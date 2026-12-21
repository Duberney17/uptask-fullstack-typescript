import { Router } from "express";
import { body, param } from "express-validator";
import { ProjectController } from "../controllers/projectController";
import { TaskController } from "../controllers/taskController";
import { TeamController } from "../controllers/TeamController";
import { NoteController } from "../controllers/NoteController";
import { handleInputErrors } from "../middleware/validation";
import { projectExists, hasProjectAccess, isProjectManager } from "../middleware/project";
import { taskExists, taskBelongsToProject } from "../middleware/task";
import { taskStatus } from "../models/Task";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

const validateProjectId = param('id').isMongoId().withMessage('Invalid project ID');

const validateProjectBody = [
    body('projectName').notEmpty().withMessage('Project name is required'),
    body('clientName').notEmpty().withMessage('Client name is required'),
    body('description').notEmpty().withMessage('Description is required')
];

const validateTaskBody = [
    body('name').notEmpty().withMessage('Task name is required'),
    body('description').notEmpty().withMessage('Description is required')
];

router.get('/',
    ProjectController.getAllProjects
);

router.post('/',
    validateProjectBody,
    handleInputErrors,
    ProjectController.createProject
);

router.get('/:id',
    validateProjectId,
    handleInputErrors,
    ProjectController.getProjectById
);

router.put('/:id',
    validateProjectId,
    validateProjectBody,
    handleInputErrors,
    ProjectController.updateProject
);

router.delete('/:id',
    validateProjectId,
    handleInputErrors,
    ProjectController.deleteProject
);

router.param('projectID', projectExists);
router.param('projectID', hasProjectAccess);
router.param('taskID', taskExists);
router.param('taskID', taskBelongsToProject);

router.post('/:projectID/tasks',
    isProjectManager,
    validateTaskBody,
    handleInputErrors,
    TaskController.createTask
);

router.get('/:projectID/tasks',
    TaskController.getProjectTasks
);

router.get('/:projectID/tasks/:taskID',
    TaskController.getTaskById
);

router.put('/:projectID/tasks/:taskID',
    isProjectManager,
    validateTaskBody,
    handleInputErrors,
    TaskController.updateTask
);

router.delete('/:projectID/tasks/:taskID',
    isProjectManager,
    TaskController.deleteTask
);

router.post('/:projectID/tasks/:taskID/status',
    body('status')
        .notEmpty().withMessage('Status is required')
        .isIn(Object.values(taskStatus)).withMessage('Invalid status'),
    handleInputErrors,
    TaskController.updateStatus
);

router.post('/:projectID/team/find',
    isProjectManager,
    body('email')
        .isEmail().withMessage('El email no es válido'),
    handleInputErrors,
    TeamController.findMemberByEmail
);

router.get('/:projectID/team',
    isProjectManager,
    TeamController.getProjectTeam
);

router.post('/:projectID/team',
    isProjectManager,
    body('id')
        .isMongoId().withMessage('ID de usuario no válido'),
    handleInputErrors,
    TeamController.addMemberById
);

router.delete('/:projectID/team/:userID',
    isProjectManager,
    param('userID')
        .isMongoId().withMessage('ID de usuario no válido'),
    handleInputErrors,
    TeamController.removeMemberById
);

router.post('/:projectID/tasks/:taskID/notes',
    body('content')
        .notEmpty().withMessage('El contenido de la nota es obligatorio'),
    handleInputErrors,
    NoteController.createNote
);

router.get('/:projectID/tasks/:taskID/notes',
    NoteController.getTaskNotes
);

router.delete('/:projectID/tasks/:taskID/notes/:noteID',
    NoteController.deleteNote
);

export default router;
