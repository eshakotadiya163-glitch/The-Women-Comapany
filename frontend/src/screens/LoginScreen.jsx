import React, {
  useState,
  useContext,
  useEffect,
  useRef
} from "react";

import {
  useNavigate,
  useLocation
} from "react-router-dom";

import { AuthContext } from "../context/AuthContext";

import { toast } from "react-toastify";

import api from "../utils/api";

import {
  sendOtpToPhone,
  auth,
  clearRecaptcha
} from "../utils/firebase";

import {
  OTPVerificationScreen
} from "../components/FirebaseOtpComponents";


import {
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail
} from "firebase/auth";


import "./AuthScreens.css";



// ---- Inline icons (no extra package needed) ----

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
  </svg>
);

const FacebookIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2">
    <path d="M22.675 0h-21.35C.595 0 0 .595 0 1.325v21.351C0 23.404.595 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24h-1.918c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.405 24 24 23.404 24 22.676V1.325C24 .595 23.405 0 22.675 0z"/>
  </svg>
);



const LoginScreen = () => {


  const [phone,setPhone] = useState("");

  const [loading,setLoading] = useState(false);

  const [requiresOtp,setRequiresOtp] = useState(false);

  const [timer,setTimer] = useState(0);

  const [confirmationResult,setConfirmationResult] = useState(null);

  const [formattedPhone,setFormattedPhone] = useState("");



  const [loginMethod,setLoginMethod] =
  useState("credentials");



  const [emailOrUsername,setEmailOrUsername] =
  useState("");

  const [password,setPassword] =
  useState("");



  const [showForgotPassword,setShowForgotPassword] =
  useState(false);


  const [resetEmail,setResetEmail] =
  useState("");


  const [resetLoading,setResetLoading] =
  useState(false);



  const {
    login,
    userInfo
  } = useContext(AuthContext);



  const navigate = useNavigate();

  const location = useLocation();


  const intervalRef = useRef(null);



  const redirect =
  new URLSearchParams(location.search)
  .get("redirect") || "/";




  useEffect(()=>{

    if(userInfo){

      navigate(redirect);

    }

  },[
    userInfo,
    redirect,
    navigate
  ]);




  // Firebase captcha cleanup

  useEffect(()=>{


    return ()=>{

      clearRecaptcha();

    };


  },[]);




  // OTP Timer

  useEffect(()=>{


    if(timer > 0){


      intervalRef.current =
      setInterval(()=>{


        setTimer(
          prev => prev - 1
        );


      },1000);


    }
    else{


      clearInterval(
        intervalRef.current
      );


    }



    return ()=>{

      clearInterval(
        intervalRef.current
      );

    }


  },[timer]);







  // EMAIL LOGIN

  const handleCredentialsLogin = async(e)=>{


    e.preventDefault();


    if(
      !emailOrUsername ||
      !password
    ){

      toast.error(
        "Please enter both email and password."
      );

      return;

    }



    setLoading(true);



    try{


      let idToken = null;

      let userData;



      if(emailOrUsername.includes("@")){


        try{


          const userCredential =
          await signInWithEmailAndPassword(
            auth,
            emailOrUsername,
            password
          );


          idToken =
          await userCredential.user.getIdToken();



        }
        catch(error){

          console.log(
            "Firebase email login failed"
          );

        }


      }




      if(idToken){


        const response =
        await api.post(
          "/auth/firebase-login",
          {
            idToken
          }
        );


        userData =
        response.data;


      }
      else{


        const response =
        await api.post(
          "/auth/login",
          {
            email:emailOrUsername,
            password
          }
        );


        userData =
        response.data;


      }




      login(userData);


      toast.success(
        "Successfully logged in!"
      );


      navigate(redirect);



    }
    catch(error){


      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Login failed"
      );


    }
    finally{

      setLoading(false);

    }


  };







  // GOOGLE LOGIN


  const handleGoogleLogin = async()=>{


    setLoading(true);


    try{


      const provider =
      new GoogleAuthProvider();



      provider.setCustomParameters({
        prompt:"select_account"
      });



      const result =
      await signInWithPopup(
        auth,
        provider
      );



      const idToken =
      await result.user.getIdToken();



      const response =
      await api.post(
        "/auth/firebase-login",
        {
          idToken
        }
      );



      login(response.data);



      toast.success(
        "Google login successful"
      );


      navigate(redirect);



    }
    catch(error){


      toast.error(
        error.message
      );


    }
    finally{

      setLoading(false);

    }


  };





  // FACEBOOK LOGIN


  const handleFacebookLogin = async()=>{


    setLoading(true);


    try{


      const provider =
      new FacebookAuthProvider();



      const result =
      await signInWithPopup(
        auth,
        provider
      );



      const idToken =
      await result.user.getIdToken();



      const response =
      await api.post(
        "/auth/firebase-login",
        {
          idToken
        }
      );



      login(response.data);


      toast.success(
        "Facebook login successful"
      );


      navigate(redirect);



    }
    catch(error){


      toast.error(
        error.message
      );


    }
    finally{

      setLoading(false);

    }


  };
  // SEND OTP

const handleSendOtp = async(e)=>{

  e.preventDefault();


  const cleanedPhone =
  phone.replace(/\D/g,'');



  if(cleanedPhone.length !== 10){

    toast.error(
      "Enter valid 10 digit mobile number"
    );

    return;

  }



  setLoading(true);



  const fullPhone =
  `+91${cleanedPhone}`;



  setFormattedPhone(fullPhone);



  try{


    const result =
    await sendOtpToPhone(
      fullPhone,
      "recaptcha-container"
    );



    setConfirmationResult(result);


    setRequiresOtp(true);


    setTimer(60);



    toast.success(
      "OTP sent successfully"
    );



  }
  catch(error){


    toast.error(
      error.message
    );


  }
  finally{


    setLoading(false);


  }

};





// VERIFY OTP

const handleVerifyOtp = async(code)=>{


  setLoading(true);



  try{


    if(!confirmationResult){

      throw new Error(
        "OTP session expired"
      );

    }



    const userCredential =
    await confirmationResult.confirm(code);



    const idToken =
    await userCredential.user.getIdToken();



    const response =
    await api.post(
      "/auth/firebase-login",
      {
        idToken,
        phone:formattedPhone
      }
    );



    login(response.data);



    toast.success(
      "Login successful"
    );



    navigate(redirect);



  }
  catch(error){


    toast.error(
      error.message
    );


  }
  finally{


    setLoading(false);


  }


};






// RESEND OTP

const handleResend = async()=>{


  if(timer > 0)
    return;



  setLoading(true);



  try{


    clearRecaptcha();



    await new Promise(
      resolve => setTimeout(resolve,500)
    );



    const result =
    await sendOtpToPhone(
      formattedPhone,
      "recaptcha-container"
    );



    setConfirmationResult(result);



    setTimer(60);



    toast.success(
      "OTP resent"
    );



  }
  catch(error){


    toast.error(
      error.message
    );


  }
  finally{


    setLoading(false);


  }


};






// FORGOT PASSWORD

const handleForgotPasswordSubmit = async(e)=>{


  e.preventDefault();



  if(!resetEmail){

    toast.error(
      "Enter email address"
    );

    return;

  }



  setResetLoading(true);



  try{


    await api.post(
      "/auth/forgot-password",
      {
        email:resetEmail
      }
    );



    await sendPasswordResetEmail(
      auth,
      resetEmail
    );



    toast.success(
      "Password reset email sent"
    );



    setShowForgotPassword(false);

    setResetEmail("");



  }
  catch(error){


    toast.error(
      error.message
    );


  }
  finally{


    setResetLoading(false);


  }


};



  // ---- Shared brand panel (left side) ----

  const BrandPanel = () => (
    <div className="auth-brand-panel">
      <div className="auth-brand-content">
        <span className="auth-brand-name">THE WOMEN COMPANY</span>
        <h2 className="auth-brand-tagline">
          Beauty that<br />speaks for you.
        </h2>
        <p className="auth-brand-sub">
          Sign in to track your orders, save your favourites,
          and check out faster every time.
        </p>

        <ul className="auth-brand-perks">
          <li><span className="perk-dot" />Free shipping on orders over ₹500</li>
          <li><span className="perk-dot" />Cash on delivery available</li>
          <li><span className="perk-dot" />Easy 7-day returns</li>
        </ul>
      </div>

      <div className="auth-brand-deco" aria-hidden="true">
        <span className="deco-circle deco-circle-1" />
        <span className="deco-circle deco-circle-2" />
        <span className="deco-circle deco-circle-3" />
      </div>
    </div>
  );



if(showForgotPassword){


return(

<div className="auth-split-container">

  <BrandPanel />

  <div className="auth-form-panel">
    <div className="auth-card">

      <h1 className="auth-title">
        Forgot Password
      </h1>

      <p className="auth-subtitle">
        Enter the email linked to your account and we'll send you a reset link.
      </p>


      <form
      className="auth-form"
      onSubmit={handleForgotPasswordSubmit}
      >


      <label>
      Email Address
      </label>


      <input

      type="email"

      placeholder="you@example.com"

      value={resetEmail}

      onChange={
      e=>setResetEmail(e.target.value)
      }

      />



      <button
      className="auth-submit-btn"
      disabled={resetLoading}
      >

      {
      resetLoading
      ?
      "Sending..."
      :
      "Send Reset Link"
      }

      </button>



      <button

      type="button"

      className="switch-method-btn"

      onClick={()=>
      setShowForgotPassword(false)
      }

      >

      Back To Login

      </button>



      </form>

    </div>
  </div>

</div>


);


}







return(

<div className="auth-split-container">

  <BrandPanel />

  <div className="auth-form-panel">
    <div className="auth-card">


    {/* IMPORTANT */}
    <div id="recaptcha-container"></div>



    <h1 className="auth-title">

    {
    requiresOtp
    ?
    "Enter OTP"
    :
    "Welcome Back"

    }

    </h1>

    {
      !requiresOtp &&
      <p className="auth-subtitle">
        New here?{" "}
        <span
          className="auth-inline-link"
          onClick={() => navigate("/register")}
        >
          Create an account
        </span>
      </p>
    }





    {
    requiresOtp ?


    <div>


    <OTPVerificationScreen

    onVerify={handleVerifyOtp}

    onResend={handleResend}

    loading={loading}

    timer={timer}

    phoneNumber={formattedPhone}

    />




    <button

    className="switch-method-btn"

    onClick={()=>{


    clearRecaptcha();


    setConfirmationResult(null);


    setRequiresOtp(false);


    }}

    >

    Back

    </button>



    </div>



    :

    <form

    className="auth-form"

    onSubmit={
    loginMethod==="otp"
    ?
    handleSendOtp
    :
    handleCredentialsLogin
    }

    >




    {
    loginMethod==="otp"

    ?

    <>


    <label>
    Mobile Number
    </label>



    <div className="phone-input-wrapper">


    <span>
    +91
    </span>



    <input

    type="tel"

    maxLength="10"

    placeholder="98765 43210"

    value={phone}

    onChange={
    e=>
    setPhone(
    e.target.value.replace(/\D/g,"")
    )
    }

    />


    </div>





    <button

    className="auth-submit-btn"

    disabled={loading}

    >

    {
    loading
    ?
    "Sending OTP..."
    :
    "Send OTP"
    }


    </button>


    </>



    :


    <>


    <label>
    Email / Username
    </label>



    <input

    placeholder="you@example.com"

    value={emailOrUsername}

    onChange={
    e=>setEmailOrUsername(e.target.value)
    }

    />




    <label>
    Password
    </label>



    <input

    type="password"

    placeholder="••••••••"

    value={password}

    onChange={
    e=>setPassword(e.target.value)
    }

    />




    <span

    className="forgot-password-link"

    onClick={()=>
    setShowForgotPassword(true)
    }

    >

    Forgot Password?

    </span>




    <button

    className="auth-submit-btn"

    disabled={loading}

    >

    {
    loading
    ?
    "Signing..."
    :
    "Sign In"
    }

    </button>


    </>

    }



    </form>

    }





    <div className="auth-divider">Or Continue With</div>



    <button

    className="social-btn"

    onClick={handleGoogleLogin}

    >

    <GoogleIcon />
    Continue with Google

    </button>




    <button

    className="social-btn"

    onClick={handleFacebookLogin}

    >

    <FacebookIcon />
    Continue with Facebook

    </button>





    <button

    className="switch-method-btn"

    onClick={()=>{


    clearRecaptcha();



    setLoginMethod(
    loginMethod==="otp"
    ?
    "credentials"
    :
    "otp"
    );



    }}

    >


    {
    loginMethod==="otp"
    ?
    "Login With Email"
    :
    "Login With Mobile OTP"

    }


    </button>



    {/* Bottom registration redirect option */}
    <button
      type="button"
      className="register-redirect-btn"
      onClick={() => navigate("/register")}
    >
      Don't have an account? <span>Register</span>
    </button>



    </div>
  </div>

</div>


);


};



export default LoginScreen;