import { Router } from "express";
import { body, param } from "express-validator";
import { AuthController } from "../controllers/AuthController";
import { handleInputErrors } from "../middleware/validation";
import { authenticate } from "../middleware/auth";

const router = Router();

const validateEmail = body('email')
    .isEmail().withMessage('El email no es válido');

const validateNewPassword = [
    body('password')
        .isLength({ min: 8 }).withMessage('El password debe tener al menos 8 caracteres'),
    body('password_confirmation')
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Los passwords no son iguales');
            }
            return true;
        })
];

const validateTokenBody = body('token')
    .notEmpty().withMessage('El token es obligatorio');

router.post('/create-account',
    body('name')
        .trim()
        .notEmpty().withMessage('El nombre es obligatorio'),
    validateEmail,
    validateNewPassword,
    handleInputErrors,
    AuthController.createAccount
);

router.post('/confirm-account',
    validateTokenBody,
    handleInputErrors,
    AuthController.confirmAccount
);

router.post('/login',
    validateEmail,
    body('password')
        .notEmpty().withMessage('El password es obligatorio'),
    handleInputErrors,
    AuthController.login
);

router.post('/request-code',
    validateEmail,
    handleInputErrors,
    AuthController.requestConfirmationCode
);

router.post('/forgot-password',
    validateEmail,
    handleInputErrors,
    AuthController.forgotPassword
);

router.post('/validate-token',
    validateTokenBody,
    handleInputErrors,
    AuthController.validateToken
);

router.post('/update-password/:token',
    param('token')
        .isNumeric().withMessage('Token no válido'),
    validateNewPassword,
    handleInputErrors,
    AuthController.updatePasswordWithToken
);

router.get('/user',
    authenticate,
    AuthController.user
);

router.put('/profile',
    authenticate,
    body('name')
        .trim()
        .notEmpty().withMessage('El nombre es obligatorio'),
    validateEmail,
    handleInputErrors,
    AuthController.updateProfile
);

router.post('/update-password',
    authenticate,
    body('current_password')
        .notEmpty().withMessage('El password actual es obligatorio'),
    validateNewPassword,
    handleInputErrors,
    AuthController.updateCurrentUserPassword
);

export default router;
