import * as Yup from "yup";

// SignUp Schema
export const signUpSchema = Yup.object({
  username: Yup.string().required("Username is required"),
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
  school: Yup.string().required("Questions are compulsary."),
  firstName: Yup.string().required("Questions are compulsary."),
  birthCity: Yup.string().required("Questions are compulsary."),
});

// Login Schema
export const loginSchema = Yup.object({
  username: Yup.string().required("Username is required"),
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
});

// Forgot Schema
export const forgotSchema = Yup.object({
  username: Yup.string().required("Username is required"),
  school: Yup.string().required("Questions are compulsary."),
  firstName: Yup.string().required("Questions are compulsary."),
  birthCity: Yup.string().required("Questions are compulsary."),
});

export const changePasswordSchema = Yup.object({
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
  confirmPassword: Yup.string()
    .required("Confirm password is required")
    .min(6, "Password must be at least 6 characters"),
});
