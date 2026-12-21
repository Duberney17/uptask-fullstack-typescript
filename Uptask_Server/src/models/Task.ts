import mongoose, { Document, Schema, Types } from "mongoose";


export const taskStatus = {
    PENDING: 'pending',
    ON_HOLD: 'onHold',
    INPROGRESS: 'inProgress',
    UNDER_REVIEW: 'underReview',
    COMPLETED: 'completed'
} as const

export type TaskStatusType = typeof taskStatus[keyof typeof taskStatus];

export interface ITask extends Document{
    name: string,
    description: string,
    project: Types.ObjectId,
    status: TaskStatusType,
    completedBy: {
        user: Types.ObjectId,
        status: TaskStatusType
    }[],
    notes: Types.ObjectId[]
};

const taskSchema : Schema = new Schema({
    name: {
        type: String,
        trim: true,
        required: true
    },
    description: {
        type: String,
        trim: true,
        required: true
    },
    project: {
        type: Types.ObjectId,
        ref: 'Project'
    },
    status: {
        type: String,
        enum: Object.values(taskStatus),
        default: taskStatus.PENDING
    },
    completedBy: [
        {
            user: {
                type: Types.ObjectId,
                ref: 'User',
                default: null
            },
            status: {
                type: String,
                enum: Object.values(taskStatus),
                default: taskStatus.PENDING
            }
        }
    ],
    notes: [
        {
            type: Types.ObjectId,
            ref: 'Note'
        }
    ]
}, {timestamps: true});

const Task = mongoose.model<ITask>('Task', taskSchema);
export default Task;