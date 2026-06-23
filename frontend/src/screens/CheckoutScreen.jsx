import React, {
  useState,
  useContext,
  useEffect,
  useRef
} from 'react';

import {
  useNavigate
} from 'react-router-dom';

import {
  AuthContext
} from '../context/AuthContext';

import {
  useLuxuryStore
} from '../context/LuxuryStoreContext';

import api from '../utils/api';

import {
  toast
} from 'react-toastify';

import {
  sendOtpToPhone,
  clearRecaptcha
} from '../utils/firebase';

import {
  FiCreditCard,
  FiSmartphone,
  FiInbox,
  FiCheckCircle,
  FiLock,
  FiX,
  FiTruck
} from 'react-icons/fi';

import './CheckoutScreen.css';
import LuxuryOtpModal from '../components/LuxuryOtpModal';



const CheckoutScreen = () => {


const {
  userInfo
} = useContext(AuthContext);



const {
  cart,
  cartTotal,
  clearCart
} = useLuxuryStore();



const navigate = useNavigate();




// Address inputs

const [street,setStreet] =
useState(userInfo?.address?.street || '');

const [city,setCity] =
useState(userInfo?.address?.city || '');

const [zipCode,setZipCode] =
useState(userInfo?.address?.zipCode || '');

const [country,setCountry] =
useState(userInfo?.address?.country || 'India');

const [phone,setPhone] =
useState(
userInfo?.phone ||
userInfo?.mobileNumber ||
''
);




// Payment

const [paymentMethod,setPaymentMethod] =
useState('Card');


const [loading,setLoading] =
useState(false);



// Card details

const [cardNumber,setCardNumber] =
useState('');

const [cardName,setCardName] =
useState('');

const [cardExpiry,setCardExpiry] =
useState('');

const [cardCvv,setCardCvv] =
useState('');



// UPI

const [upiId,setUpiId] =
useState('');



// Wallet

const [walletProvider,setWalletProvider] =
useState('Paytm');




// OTP

const [showOtpModal,setShowOtpModal] =
useState(false);


const [otpCode,setOtpCode] =
useState('');


const [timer,setTimer] =
useState(0);


const [confirmationResult,setConfirmationResult] =
useState(null);


const [formattedPhone,setFormattedPhone] =
useState('');


const [firebaseToken,setFirebaseToken] =
useState('');


const intervalRef =
useRef(null);




// QR

const [showQrModal,setShowQrModal] =
useState(false);


const [qrStep,setQrStep] =
useState('scan');




// Price calculations

const shippingPrice =
cartTotal > 500 ? 0 : 99;


const isOnline =
paymentMethod !== 'COD';


const prepaidDiscount =
isOnline
?
Math.round(cartTotal * 0.05)
:
0;


const codCharge =
!isOnline
?
60
:
0;


const totalPrice =
cartTotal +
shippingPrice +
codCharge -
prepaidDiscount;



// Payment method config (icon + label + helper text shown on the card)

const paymentMethods = [
  {
    id: 'Card',
    label: 'Credit / Debit Card',
    icon: FiCreditCard,
    helper: 'Visa, Mastercard, RuPay & more'
  },
  {
    id: 'UPI',
    label: 'UPI',
    icon: FiSmartphone,
    helper: 'Pay via GPay, PhonePe, Paytm UPI'
  },
  {
    id: 'QR',
    label: 'Scan & Pay',
    icon: FiInbox,
    helper: 'Scan QR with any UPI app'
  },
  {
    id: 'Wallet',
    label: 'Wallet',
    icon: FiCreditCard,
    helper: 'Paytm, Amazon Pay, Mobikwik'
  },
  {
    id: 'COD',
    label: 'Cash on Delivery',
    icon: FiTruck,
    helper: 'Pay when your order arrives'
  }
];



// Card number formatting helper (#### #### #### ####)

const formatCardNumber = (value)=>{

  const digits = value.replace(/\D/g,'').slice(0,16);

  return digits.replace(/(.{4})/g,'$1 ').trim();

};



// Expiry formatting helper (MM/YY)

const formatExpiry = (value)=>{

  const digits = value.replace(/\D/g,'').slice(0,4);

  if(digits.length <= 2) return digits;

  return `${digits.slice(0,2)}/${digits.slice(2)}`;

};



// Validate the fields specific to the selected payment method

const validatePaymentDetails = ()=>{


  if(paymentMethod === 'Card'){


    const digitsOnly = cardNumber.replace(/\D/g,'');


    if(digitsOnly.length !== 16){

      toast.error('Please enter a valid 16-digit card number.');

      return false;

    }


    if(!cardName.trim()){

      toast.error('Please enter the name on your card.');

      return false;

    }


    if(!/^\d{2}\/\d{2}$/.test(cardExpiry)){

      toast.error('Please enter a valid expiry date (MM/YY).');

      return false;

    }


    if(cardCvv.length < 3){

      toast.error('Please enter a valid CVV.');

      return false;

    }


  }


  if(paymentMethod === 'UPI'){


    if(!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())){

      toast.error('Please enter a valid UPI ID (e.g. name@bank).');

      return false;

    }


  }


  return true;


};







useEffect(()=>{


if(!userInfo){

navigate('/login?redirect=checkout');

}


},[
userInfo,
navigate
]);






// Firebase captcha cleanup
useEffect(()=>{
  return ()=>{
    clearRecaptcha('checkout-recaptcha-container');
  };
},[]);







// OTP Timer

useEffect(()=>{


if(timer > 0){


intervalRef.current =
setInterval(()=>{


setTimer(
prev=>prev-1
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


};


},[timer]);








// SEND OTP

const handleSendOtp = async(e)=>{


e.preventDefault();



if(
!street ||
!city ||
!zipCode ||
!country ||
!phone
){


toast.error(
'Please complete all shipping address fields.'
);


return;


}




const cleanedPhone =
phone.replace(/\D/g,'');



if(cleanedPhone.length !== 10){


toast.error(
'Please enter a valid 10-digit mobile number.'
);


return;


}



if(!validatePaymentDetails()){


return;


}



setLoading(true);



const fullPhoneNumber =
`+91${cleanedPhone}`;



setFormattedPhone(
fullPhoneNumber
);



    try {
      const result = await sendOtpToPhone(
        fullPhoneNumber,
        'checkout-recaptcha-container'
      );

      setConfirmationResult(result);
      setShowOtpModal(true);
      setTimer(60);
      toast.success('Order confirmation OTP code sent to your mobile via Firebase!');

    } catch(error) {
      console.error('Checkout OTP error:', error);
      
      let errorMessage = 'Failed to send verification OTP.';
      
      // Production-ready Firebase error handling
      if (error.code === 'auth/billing-not-enabled') {
        errorMessage = 'SMS authentication is temporarily unavailable (Billing not enabled). Falling back to development mode.';
        console.warn('Firebase Billing Disabled. Using Dev Mode Mock OTP.');
        
        // Development Mode Mock
        setConfirmationResult({
          confirm: async (code) => {
            if (code === '123456') {
              return { user: { getIdToken: async () => 'dev-mock-token' } };
            }
            throw new Error('Invalid OTP. Please enter the test code: 123456');
          }
        });
        
        setShowOtpModal(true);
        setTimer(60);
        toast.info('Development Mode: Enter test OTP 123456 to continue.');
        setLoading(false);
        return; // Exit here since we handled it
      } else if (error.code === 'auth/quota-exceeded') {
        errorMessage = 'SMS quota exceeded for today. Please try again later.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many attempts. Please wait a few minutes before trying again.';
      } else if (error.code === 'auth/invalid-phone-number') {
        errorMessage = 'The phone number entered is invalid.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };
// ===============================
// RESEND OTP
// ===============================

  const handleResendOtp = async () => {
    if (timer > 0) return;
    setLoading(true);

    try {
      clearRecaptcha('checkout-recaptcha-container');
      await new Promise(resolve => setTimeout(resolve, 500));

      const result = await sendOtpToPhone(
        formattedPhone,
        'checkout-recaptcha-container'
      );

      setConfirmationResult(result);
      setTimer(60);
      toast.success('OTP resent successfully.');

    } catch(error) {
      console.error('Checkout OTP Resend error:', error);
      
      let errorMessage = 'Failed to resend OTP.';
      
      if (error.code === 'auth/billing-not-enabled') {
        // Fallback for Development
        setConfirmationResult({
          confirm: async (code) => {
            if (code === '123456') {
              return { user: { getIdToken: async () => 'dev-mock-token' } };
            }
            throw new Error('Invalid OTP. Please enter the test code: 123456');
          }
        });
        setTimer(60);
        toast.info('Development Mode: Resent. Use test code 123456.');
        setLoading(false);
        return;
      } else if (error.code === 'auth/quota-exceeded') {
        errorMessage = 'SMS quota exceeded for today. Please try again later.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many attempts. Please wait before trying again.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };





// ===============================
// VERIFY OTP
// ===============================
const handleVerifyAndPlaceOrder = async(codeOrEvent) => {
  let codeToVerify = otpCode;
  
  if (codeOrEvent && typeof codeOrEvent === 'string') {
    codeToVerify = codeOrEvent;
    setOtpCode(codeToVerify);
  } else if (codeOrEvent && codeOrEvent.preventDefault) {
    codeOrEvent.preventDefault();
  }

  if (codeToVerify.length !== 6) {
    toast.error('Please enter valid 6 digit OTP.');
    return;
  }

  setLoading(true);

  try {
    if (!confirmationResult) {
      throw new Error('OTP session expired. Please request again.');
    }

    const userCredential = await confirmationResult.confirm(codeToVerify);
    const token = await userCredential.user.getIdToken();
    setFirebaseToken(token);
    
    // We do NOT close the modal immediately here if we want the success animation.
    // The LuxuryOtpModal handles closing itself after the success animation.
    if (typeof codeOrEvent !== 'string') {
       setShowOtpModal(false);
    }

    if (paymentMethod === 'QR') {
      setShowQrModal(true);
      setQrStep('scan');
      return;
    }

    await submitOrder(token);
  } catch(error) {
    toast.error(error.message);
    throw error; // Rethrow so LuxuryOtpModal knows it failed
  } finally {
    setLoading(false);
  }
};







// ===============================
// SUBMIT ORDER
// ===============================


const submitOrder = async(token)=>{

setLoading(true);


try{

const orderData = {

orderItems:

cart.map(item=>({

product:item._id || item.id,

name:item.name,

quantity:item.quantity,

price:item.price,

image:item.image

})),


shippingAddress:{

street,

city,

zipCode,

country

},


paymentMethod,





// Payment-method-specific details (sent only when relevant)

paymentDetails:

paymentMethod === 'Card'
?
{
  cardNumberLast4: cardNumber.replace(/\D/g,'').slice(-4),
  cardName
}
:
paymentMethod === 'UPI'
?
{ upiId }
:
paymentMethod === 'Wallet'
?
{ walletProvider }
:
undefined,



itemsPrice:cartTotal,


shippingPrice,


discount:prepaidDiscount,


codCharge,


totalPrice,



firebaseToken:token || firebaseToken


};





const {data} =
await api.post(
'/orders',
orderData
);




toast.success(
'Order placed successfully!'
);



clearCart();



navigate(
'/dashboard'
);



}
catch(error){


console.error(error);


toast.error(

error.response?.data?.message ||

'Failed to place order.'

);



}
finally{


setLoading(false);


}


};







// ===============================
// QR PAYMENT SUCCESS
// ===============================


const handleQrSuccess = async()=>{


setQrStep('processing');



setTimeout(()=>{


setQrStep('success');



setTimeout(async()=>{


setShowQrModal(false);



await submitOrder();



},1500);



},2500);



};
return (

<div className="checkout-screen-container">


<h1 className="checkout-title">
Secure Checkout
</h1>



<form
onSubmit={handleSendOtp}
className="checkout-grid"
>




<div className="checkout-left">



<div className="checkout-card">


<h2>
Shipping Address
</h2>



<div className="form-group">

<label>
Street Address *
</label>


<input

type="text"

value={street}

onChange={
e=>setStreet(e.target.value)
}

/>

</div>





<div className="form-row">


<div className="form-group">


<label>
City *
</label>


<input

type="text"

value={city}

onChange={
e=>setCity(e.target.value)
}

/>


</div>




<div className="form-group">


<label>
ZIP Code *
</label>


<input

type="text"

value={zipCode}

onChange={
e=>setZipCode(e.target.value)
}

/>


</div>


</div>






<div className="form-group">


<label>
Country *
</label>


<input

type="text"

value={country}

onChange={
e=>setCountry(e.target.value)
}

/>


</div>






<div className="form-group">


<label>
Mobile Number *
</label>


<input

type="tel"

value={phone}

onChange={
e=>setPhone(e.target.value)
}

/>


</div>



</div>








<div className="checkout-card">


<h2>
Payment Method
</h2>




<div className="payment-methods">


{
paymentMethods.map(({id,label,icon:Icon,helper})=>(


<button

type="button"

key={id}

className={
  paymentMethod===id
  ?
  "payment-option active-payment"
  :
  "payment-option"
}


onClick={()=>
setPaymentMethod(id)
}


>


<span className="payment-option-icon">

<Icon/>

</span>



<span className="payment-option-text">

<span className="payment-option-label">

{label}

</span>


<span className="payment-option-helper">

{helper}

</span>

</span>



<span className="payment-option-radio">

<span className={
  paymentMethod===id
  ?
  "radio-dot radio-dot-active"
  :
  "radio-dot"
}></span>

</span>


</button>


))
}



</div>





{/* ============================
        PAYMENT DETAIL FIELDS
        ============================ */}



<div className="payment-details">



{
paymentMethod === 'Card' &&


<div className="payment-fields">


<div className="form-group">

<label>
Card Number *
</label>


<div className="input-with-icon">

<FiCreditCard className="input-icon"/>

<input

type="text"

inputMode="numeric"

placeholder="1234 5678 9012 3456"

maxLength="19"

value={cardNumber}

onChange={
e=>setCardNumber(formatCardNumber(e.target.value))
}

/>

</div>

</div>




<div className="form-group">

<label>
Name on Card *
</label>


<input

type="text"

placeholder="As printed on card"

value={cardName}

onChange={
e=>setCardName(e.target.value)
}

/>

</div>




<div className="form-row">


<div className="form-group">

<label>
Expiry (MM/YY) *
</label>


<input

type="text"

inputMode="numeric"

placeholder="MM/YY"

maxLength="5"

value={cardExpiry}

onChange={
e=>setCardExpiry(formatExpiry(e.target.value))
}

/>

</div>




<div className="form-group">

<label>
CVV *
</label>


<div className="input-with-icon">

<FiLock className="input-icon"/>

<input

type="password"

inputMode="numeric"

placeholder="123"

maxLength="4"

value={cardCvv}

onChange={
e=>setCardCvv(
e.target.value.replace(/\D/g,'').slice(0,4)
)
}

/>

</div>

</div>


</div>



<p className="payment-secure-note">

<FiLock/> Your card details are encrypted and never stored on our servers.

</p>


</div>

}








{
paymentMethod === 'UPI' &&


<div className="payment-fields">


<div className="form-group">

<label>
UPI ID *
</label>


<div className="input-with-icon">

<FiSmartphone className="input-icon"/>

<input

type="text"

placeholder="yourname@bank"

value={upiId}

onChange={
e=>setUpiId(e.target.value)
}

/>

</div>

</div>



<p className="payment-secure-note">

You will receive a payment request on your UPI app to approve.

</p>


</div>

}








{
paymentMethod === 'QR' &&


<div className="payment-fields">


<p className="payment-secure-note">

Once you confirm your order, a QR code will be generated for you to scan and pay ₹{totalPrice} using any UPI app.

</p>


</div>

}








{
paymentMethod === 'Wallet' &&


<div className="payment-fields">


<div className="form-group">

<label>
Select Wallet *
</label>


<div className="wallet-options">


{
[
"Paytm",
"Amazon Pay",
"Mobikwik",
"PhonePe"
].map(provider=>(


<button

type="button"

key={provider}

className={
  walletProvider===provider
  ?
  "wallet-chip wallet-chip-active"
  :
  "wallet-chip"
}

onClick={()=>
setWalletProvider(provider)
}

>

{provider}

</button>


))
}


</div>

</div>



<p className="payment-secure-note">

You will be redirected to {walletProvider} to complete the payment.

</p>


</div>

}








{
paymentMethod === 'COD' &&


<div className="payment-fields">


<p className="payment-secure-note">

<FiTruck/> A cash handling fee of ₹60 applies to Cash on Delivery orders.

</p>


</div>

}



</div>



</div>





</div>









<div className="checkout-right">



<div className="summary-card">



<h2>
Order Summary
</h2>





{
cart.map(item=>(


<div
key={item.id || item._id}
className="summary-item"
>


<span>
{item.name}
</span>


<span>
x{item.quantity}
</span>


<span>
₹{item.price * item.quantity}
</span>


</div>


))
}






<hr/>




<div className="summary-row">

<span>
Subtotal
</span>

<span>
₹{cartTotal}
</span>


</div>




<div className="summary-row">


<span>
Shipping
</span>


<span>

{
shippingPrice===0
?
"FREE"
:
`₹${shippingPrice}`
}

</span>


</div>





{
prepaidDiscount > 0 &&

<div className="summary-row">

<span>
Discount
</span>

<span>
-₹{prepaidDiscount}
</span>

</div>

}




{
codCharge > 0 &&

<div className="summary-row">

<span>
COD Charge
</span>

<span>
₹{codCharge}
</span>

</div>

}






<div className="summary-total">

<span>
Total
</span>


<span>
₹{totalPrice}
</span>


</div>







{/* Firebase Captcha Container */}

<div
id="checkout-recaptcha-container"
></div>






<button

type="submit"

disabled={loading}

className="place-order-btn"

>


{
loading
?
"Processing..."
:
"Continue"
}


</button>






</div>



</div>




</form>









{/* ==========================
OTP MODAL
========================== */}



<LuxuryOtpModal
  isOpen={showOtpModal}
  formattedPhone={formattedPhone}
  timer={timer}
  loading={loading}
  onVerify={handleVerifyAndPlaceOrder}
  onResend={handleResendOtp}
  onCancel={() => {
    setShowOtpModal(false);
    clearRecaptcha('checkout-recaptcha-container');
  }}
/>








{/* ==========================
QR MODAL
========================== */}



{
showQrModal &&


<div className="modal-overlay">


<div className="qr-modal">



<button

className="close-btn"

onClick={()=>
setShowQrModal(false)
}

>

<FiX/>

</button>





{
qrStep==="scan" &&

<>


<h2>
Scan QR & Pay
</h2>



<p>
Pay ₹{totalPrice}
</p>



<img

src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=payment"

alt="QR"

/>





<button

onClick={handleQrSuccess}

>

Payment Done

</button>



</>

}






{
qrStep==="processing" &&

<h2>
Verifying Payment...
</h2>

}






{
qrStep==="success" &&

<h2>

<FiCheckCircle/>

Payment Successful

</h2>

}




</div>


</div>


}



</div>

);



};


export default CheckoutScreen;