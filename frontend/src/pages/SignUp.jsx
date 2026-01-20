import { useState } from "react";
import logo from "../images/logo.png";
import image from "../images/authPageSide.png";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  setUsername as setReduxUsername,
  setUserId,
} from "../utils/UserSlice.js";
import PopupModal from "../components/PopupModal.jsx";
import {
  loginSchema,
  signUpSchema,
  forgotSchema,
  changePasswordSchema,
} from "../utils/validationSchema.js"; // ✅ Import all four schemas

const SignUp = () => {
  const [formData, setFormData] = useState({
    username: "",
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    school: "",
    firstName: "",
    birthCity: "",
  });

  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const usernamefromredux = useSelector((state) => state.user.username);
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setForgotPassword] = useState(false);
  const [changePassword, setChangePassword] = useState(false);

  // ✅ Modal states
  const [isOpen, setIsOpen] = useState(false);
  const [modalType, setModalType] = useState("success");
  const [message, setMessage] = useState("");

  // ✅ Toggle login/signup
  const handleToggle = () => {
    setIsLogin((prev) => !prev);
    setForgotPassword(false);
    setErrors({}); // clear validation errors
    setFormData({
      username: "",
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      school: "",
      firstName: "",
      birthCity: "",
    });
  };

  // ✅ Handle input changes with dynamic schema
  const handleChange = async (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    let currentSchema;
    if (isForgotPassword) {
      currentSchema = changePassword ? changePasswordSchema : forgotSchema;
    } else {
      currentSchema = isLogin ? loginSchema : signUpSchema;
    }

    try {
      await currentSchema.validateAt(name, { [name]: value });
      setErrors((prev) => ({ ...prev, [name]: "" }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, [name]: err.message }));
    }
  };

  // ✅ Login handler
  const handleLogin = async () => {
    try {
      await loginSchema.validate(formData, { abortEarly: false });
    } catch (validationError) {
      const newErrors = {};
      validationError.inner.forEach((err) => {
        newErrors[err.path] = err.message;
      });
      setErrors(newErrors);
      return;
    }

    axios
      .post(
        `${import.meta.env.VITE_BACKEND_URL}/api/login`,
        {
          username: formData.username,
          password: formData.password,
        },
        { withCredentials: true }
      )
      .then((res) => {
        dispatch(setReduxUsername(res.data.user.username));
        dispatch(setUserId(res.data.user.id));
        setMessage("Login successful!");
        setModalType("success");
        setIsOpen(true);
        navigate(`/home`);
      })
      .catch(() => {
        setMessage("Invalid username or password!");
        setModalType("error");
        setIsOpen(true);
      });
  };

  // ✅ SignUp handler
  const handleSignUp = async () => {
    try {
      await signUpSchema.validate(formData, { abortEarly: false });
    } catch (validationError) {
      const newErrors = {};
      validationError.inner.forEach((err) => {
        newErrors[err.path] = err.message;
      });
      setErrors(newErrors);
      return;
    }
    const { confirmPassword, ...payload } = formData;
    axios
      .post(`${import.meta.env.VITE_BACKEND_URL}/api/sign-up`, payload)
      .then((res) => {
        dispatch(setReduxUsername(formData.username));
        setMessage("Account created successfully! Click login to continue.");
        setModalType("success");
        setIsOpen(true);
        setIsLogin(true); // toggle to login after success
      })
      .catch((error) => {
        if (error.response?.status === 409) {
          setMessage("Username already exists!");
          setModalType("error");
        } else {
          setMessage("Signup failed. Try again!");
          setModalType("error");
        }
        setIsOpen(true);
      });
  };
  // Forgot Handler
  const handleForgotPassword = async () => {
    try {
      await forgotSchema.validate(formData, { abortEarly: false });
    } catch (validationError) {
      const newErrors = {};
      validationError.inner.forEach((err) => {
        newErrors[err.path] = err.message;
        console.log(err.path, err.message);
      });
      setErrors(newErrors);
      return;
    }
    axios
      .post(`${import.meta.env.VITE_BACKEND_URL}/api/forgot-password`, {
        username: formData.username,
        school: formData.school,
        firstName: formData.firstName,
        birthCity: formData.birthCity,
      })
      .then((res) => {
        setMessage("Verification Successfull");
        setModalType("success");
        setIsOpen(true);
        setChangePassword((prev) => !prev);
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          setMessage("User not found!");
          setModalType("error");
        } else {
          setMessage("Verification failed. Try again!");
          setModalType("error");
        }
        setIsOpen(true);
      });
  };

  //Change Password Handler
  const handleChangePassword = () => {
    if (formData.password !== formData.confirmPassword) {
      alert("Password does not match!");
    } else {
      axios
        .post(`${import.meta.env.VITE_BACKEND_URL}/api/change-password`, {
          password: formData.password,
          username: formData.username,
        })
        .then((res) => {
          setMessage("Password Changed Successfully");
          setModalType("success");
          setIsOpen(true);
          setChangePassword((prev) => !prev);
          setForgotPassword(false);
          setIsLogin(true);
        })
        .catch((error) => {
          if (error.response?.status === 404) {
            setMessage("User not found!");
            setModalType("error");
          } else {
            setMessage("Password change failed. Try again!");
            setModalType("error");
          }
          setIsOpen(true);
        });
    }
  };

  return (
    <div className="container w-screen min-h-screen flex items-center justify-between pl-[100px]">
      <div className="left w-[35%]">
        <img className="w-[200px]" src={logo} alt="Logo" />
        <div className="w-full mt-[60px]">
          {!changePassword ? (
            <div className="inputBox">
              <input
                required
                type="text"
                name="username"
                placeholder="Username"
                onChange={handleChange}
                value={formData.username}
              />
              {errors.username && (
                <p className="text-red-500">{errors.username}</p>
              )}
            </div>
          ) : (
            <></>
          )}

          {!isLogin ? (
            <>
              <div className="inputBox">
                <input
                  required
                  type="text"
                  name="name"
                  placeholder="Name"
                  onChange={handleChange}
                  value={formData.name}
                />
                {errors.name && <p className="text-red-500">{errors.name}</p>}
              </div>

              <div className="inputBox">
                <input
                  required
                  type="email"
                  name="email"
                  placeholder="Email"
                  onChange={handleChange}
                  value={formData.email}
                />
                {errors.email && <p className="text-red-500">{errors.email}</p>}
              </div>
            </>
          ) : (
            <></>
          )}

          {!isForgotPassword || changePassword ? (
            <div className="inputBox">
              <input
                required
                type="password"
                name="password"
                placeholder={!changePassword ? "Password" : "New Password"}
                onChange={handleChange}
                value={formData.password}
              />
              {errors.password && (
                <p className="text-red-500">{errors.password}</p>
              )}
            </div>
          ) : (
            <></>
          )}

          {changePassword ? (
            <div className="inputBox">
              <input
                type="password"
                required
                name="confirmPassword"
                placeholder="Confirm Password"
                onChange={handleChange}
                value={formData.confirmPassword}
              />
            </div>
          ) : (
            <></>
          )}

          {(!isLogin || isForgotPassword) && !changePassword ? (
            <>
              <div className="inputBox">
                <input
                  required
                  type="text"
                  name="school"
                  placeholder="Enter first school name"
                  onChange={handleChange}
                  value={formData.school}
                />
                {errors.school && (
                  <p className="text-red-500">{errors.school}</p>
                )}
              </div>

              <div className="inputBox">
                <input
                  required
                  type="text"
                  name="firstName"
                  placeholder="Enter your first name"
                  onChange={handleChange}
                  value={formData.firstName}
                />
                {errors.firstName && (
                  <p className="text-red-500">{errors.firstName}</p>
                )}
              </div>

              <div className="inputBox">
                <input
                  required
                  type="text"
                  name="birthCity"
                  placeholder="Enter your birth city"
                  onChange={handleChange}
                  value={formData.birthCity}
                />
                {errors.birthCity && (
                  <p className="text-red-500">{errors.birthCity}</p>
                )}
              </div>
            </>
          ) : (
            <div></div>
          )}

          {!changePassword ? (
            <p className="text-[grey] mt-2">
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
              <button onClick={handleToggle} className="text-[#00AEEF]">
                {isLogin ? "Sign Up" : "Login"}
              </button>
            </p>
          ) : (
            <></>
          )}

          {!isForgotPassword ? (
            isLogin ? (
              <div>
                <button
                  className="btnBlue w-full mt-[20px]"
                  onClick={handleLogin}
                >
                  Login
                </button>
                <button
                  className="text-blue-400 w-full mt-[20px] cursor-pointer"
                  onClick={() => setForgotPassword(!isForgotPassword)}
                >
                  Forgot password
                </button>
              </div>
            ) : (
              <button
                className="btnBlue w-full mt-[20px]"
                onClick={handleSignUp}
              >
                Sign Up
              </button>
            )
          ) : !changePassword ? (
            <button
              className="btnBlue w-full mt-[20px]"
              onClick={handleForgotPassword}
            >
              Verify
            </button>
          ) : (
            <button
              className="btnBlue w-full mt-[20px]"
              onClick={handleChangePassword}
            >
              Change Password
            </button>
          )}
        </div>
      </div>

      <div className="right w-[55%]">
        <img
          className="h-[100vh] w-[100%] object-cover"
          src={image}
          alt="Auth"
        />
      </div>

      <PopupModal
        message={message}
        type={modalType}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
};

export default SignUp;
