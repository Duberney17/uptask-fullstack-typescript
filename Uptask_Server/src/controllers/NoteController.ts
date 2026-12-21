import { Request, Response } from "express";
import { isValidObjectId, Types } from "mongoose";
import Note from "../models/Note";

export class NoteController {

    static createNote = async (req: Request, res: Response) => {
        try {
            const note = new Note({
                content: req.body.content,
                createdBy: req.user!._id,
                task: req.task._id
            });

            req.task.notes.push(note._id as Types.ObjectId);
            await Promise.all([note.save(), req.task.save()]);

            res.status(201).json({ message: 'Nota creada correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al crear la nota' });
        }
    };

    static getTaskNotes = async (req: Request, res: Response) => {
        try {
            const notes = await Note.find({ task: req.task._id })
                .populate({ path: 'createdBy', select: '_id name email' });
            res.status(200).json(notes);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al obtener las notas' });
        }
    };

    static deleteNote = async (req: Request, res: Response) => {
        try {
            const { noteID } = req.params;

            if (!isValidObjectId(noteID)) {
                res.status(400).json({ error: 'ID de nota no válido' });
                return;
            }

            const note = await Note.findById(noteID);

            if (!note || note.task.toString() !== req.task._id.toString()) {
                res.status(404).json({ error: 'Nota no encontrada' });
                return;
            }

            if (note.createdBy.toString() !== String(req.user!._id)) {
                res.status(403).json({ error: 'Solo el autor puede eliminar la nota' });
                return;
            }

            req.task.notes = req.task.notes.filter(id => id.toString() !== note._id.toString());
            await Promise.all([note.deleteOne(), req.task.save()]);

            res.status(200).json({ message: 'Nota eliminada correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al eliminar la nota' });
        }
    };
}
