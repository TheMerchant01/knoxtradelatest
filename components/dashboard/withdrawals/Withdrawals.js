"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import Btcpayment from "./Btcpayment";
import { useUserData } from "../../../contexts/userrContext";
import axios from "axios";
import { useTheme } from "../../../contexts/themeContext";
import { Skeleton } from "../../ui/skeleton";
import { toast as t, ToastContainer } from "react-toastify";

export default function Withdrawals() {
  const { details, coinPrices, setNotification, setDetails } = useUserData();
  const { isDarkMode } = useTheme();
  const { email } = useUserData();
  const [loading, setLoading] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [mssg, setMssg] = useState(false);
  const isVerified = details.isVerified;
  const upgraded = details.upgraded;
  const [tradeBonus, setTradeBonus] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [formData, setFormData] = useState({
    walletAddress: "",
    cryptoType: "BTC",
    amount: "",
    password: "",
    withdrawalAccount: "mainAccount",
  });
  const [btcFilled, setBtcFilled] = useState(true);
  const [formErrors, setFormErrors] = useState({
    walletAddress: "",
    cryptoType: "",
    amount: "",
    password: "",
    withdrawalAccount: "",
  });
  const handleValueChange = (value) => {
    setPaymentMethod(value);
  };

  const validateForm = (computedTradeBonus) => {
    const errors = {};
    let isValid = true;

    if (!formData.walletAddress) {
      errors.walletAddress = "Wallet Address is required";
      isValid = false;
    }
    if (!formData.amount) {
      errors.amount = "Amount is required";
      isValid = false;
    }
    if (!formData.cryptoType) {
      errors.cryptoType = "Crypto Type is required";
      isValid = false;
    }
    if (!formData.password) {
      errors.password = "Password is required";
      isValid = false;
    }

    const amount = Number(formData.amount);

    if (amount > computedTradeBonus) {
      errors.amount = `Insufficient Balance, you can only withdraw $${computedTradeBonus.toLocaleString()}`;
      isValid = false;
    }

    if (amount <= 0) {
      errors.amount = "Please add a valid amount";
      isValid = false;
    }

    if (!isValid) {
      setLoading(false);
    }
    
    setFormErrors(errors);
    
    // Refresh if there are errors
    if (Object.keys(errors).length > 0) {
      setTimeout(() => {
        window.location.reload();
      }, 3000); // Optional delay of 2 seconds to let users see the errors
    }
    
    return Object.keys(errors).length === 0;
};

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevFormData) => ({ ...prevFormData, [name]: value }));
  };

  async function loginUser(email, password) {
    const errors = {};
    setLoading(true);
    try {
      const response = await axios.post("/withdrawals/verifypw/api", {
        email,
        password,
      });

      if (response.data.success) {
        // Perform action when login is successful
        // setBtcFilled(false);
        setFormSubmitted(true);
        setLoading(false);
      } else {
        setLoading(false);
        errors.password = "Incorrect! Check password and try again";
        // Perform action when login fails
      }
    } catch (error) {
      // Handle any error that occurs during the request
      error.password = "An error occurred, Please try again later";
    }
    setFormErrors(errors);
  }

  const handleToast = () => {
    t.warn(` Withdrawal of $${formData.amount} under review`, {
      position: "top-center",
      autoClose: 50000,
      style: {
        borderRadius: "8px",
        width: "70%",
        padding: "10px",
        fontSize: "14px",
        margin: "10px auto",
        backgroundColor: "white",
        color: "#00050",
        textAlign: "center",
      },
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "light",
    });

    resetFormData();
  };


  const sendWithdrawHistory = async (e) => {
    console.log("Sending withdrawal history", formData);
    try {
      const response = await axios.post("/history/withdraw/api", {
        email,
        withdrawMethod: formData.cryptoType + " Payment - " + formData.walletAddress,
        amount: formData.amount,
        transactionStatus: "Pending",
        withdrawalAccount: formData.withdrawalAccount
      });
      if (response.data.success) {
        setDetails((prevDeets) => ({
          ...prevDeets,
          withdrawalHistory: [
            ...prevDeets.withdrawalHistory,
            {
              id: response.data.id,
              withdrawMethod: "Bitcoin Payment",
              withdrawalAccount: formData.withdrawalAccount,
              amount: formData.amount,
              transactionStatus: "Pending",
              dateAdded: response.data.date,
            },
          ],
        }));
        setNotification(
          `Withdrawal of $${formData.amount} under review`,
          "transaction",
          "pending"
        );
        handleToast();
        setLoading(false);
        //dosmothing
      }
    } catch (error) {
      console.error("Error adding withdrawal history:", error);
      setLoading(false);
      // throw error;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    let computedTradeBonus = 0;

    if (formData.withdrawalAccount === "mainAccount") {
      computedTradeBonus = Number(details.tradingBalance);
    } else if (formData.withdrawalAccount === "profit") {
      computedTradeBonus = Number(details.planBonus);
    } else if (formData.withdrawalAccount === "totalWon") {
      computedTradeBonus = Number(details.totalWon);
    }

    console.log("Trade Bonus", computedTradeBonus);
    try {
      console.log("Trade Bonus", computedTradeBonus);
      setFormSubmitted(false);

      if (validateForm(computedTradeBonus)) {
        loginUser(email, formData.password);

        // Perform submit logic here
        sendWithdrawHistory();
      }
    } catch (error) {
      console.log(error);
    }
  };

  const resetFormData = () => {
    setFormData({
      walletAddress: "",
      amount: "",
      password: "",
    });
    setFormErrors({
      walletAddress: "",
      amount: "",
      password: "",
    });
    setFormSubmitted(false);
    setMssg(false);
    setBtcFilled(true); // if applicable
  };

  return (
    <>
      <ToastContainer />
      {details === 0 ? (
        <div className="p-4">
          <Skeleton
            className={`  h-80 ${isDarkMode ? "bg-[#333]" : "bg-gray-200/80"}`}
          />
        </div>
      ) : (
        <div>


          <>
            <div>
              <div>
                <div
                  className={` sticky rounded-lg px-2 py-4  ${isDarkMode ? "bg-[#111] text-white " : "bg-white border"
                    } transition-all `}
                >
                  <div className="card-info shado-md flex items-center justify-between">
                    <div className="card-header font-bold ml-1 flex items-center ">
                      <div className="block">
                        {" "}
                        <div
                          className={`icon-cont bg-gry-50  rounded-full p-3 mr-2 text-[#00a055]  ${isDarkMode ? "bg-[#00a05520]" : "bg-[#00a05510]"
                            }`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className="w-4 h-4 text-[#00a055]"
                          >
                            <path
                              fillRule="evenodd"
                              d="M1 4a1 1 0 011-1h16a1 1 0 011 1v8a1 1 0 01-1 1H2a1 1 0 01-1-1V4zm12 4a3 3 0 11-6 0 3 3 0 016 0zM4 9a1 1 0 100-2 1 1 0 000 2zm13-1a1 1 0 11-2 0 1 1 0 012 0zM1.75 14.5a.75.75 0 000 1.5c4.417 0 8.693.603 12.749 1.73 1.111.309 2.251-.512 2.251-1.696v-.784a.75.75 0 00-1.5 0v.784a.272.272 0 01-.35.25A49.043 49.043 0 001.75 14.5z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-rw md:items-center text-xs ml-2">
                        <div
                          className={`flex items-center ${isDarkMode ? "text-white/80" : ""
                            }`}
                        >
                          <p>Available Balance</p>{" "}
                        </div>

                        <div
                          className={`mt-2 /md:mt-0 text-lg  bg-gay-200 rounded-lg /md:ml-2 /md:text-sm text-left  ${isDarkMode ? "text-white" : "text-gray-700"
                            }`}
                        >
                          {` $${details &&
                            (
                              details.tradingBalance
                            ).toLocaleString()
                            }.00`}
                        </div>
                      </div>
                    </div>
                    <div className="crypto-quivalents mx-4 flex justify-around">
                      <div
                        className={`btc flex items-center text-xs ${isDarkMode ? "bg-orange-500/10" : "bg-orange-50"
                          } rounded-xl p-3`}
                      >
                        <div className="image mr-2">
                          <Image
                            alt=""
                            src="/assets/bitcoin.webp"
                            width={20}
                            height={20}
                          />
                        </div>
                        <div className="font-bold">
                          {details &&
                            coinPrices &&
                            (tradeBonus / coinPrices?.bitcoin?.usd).toFixed(
                              5
                            )}
                        </div>
                      </div>
                      <div
                        className={`btc sm:flex hidden items-center ml-3 text-xs  rounded-xl p-3 ${isDarkMode ? "bg-cyan-500/10" : "bg-cyan-50"
                          }`}
                      >
                        <div className="image mr-2">
                          <Image
                            alt=""
                            src="/assets/Tether.webp"
                            width={20}
                            height={20}
                          />
                        </div>
                        <div className="font-bold">
                          {" "}
                          {details &&
                            coinPrices &&
                            (tradeBonus / coinPrices?.tether?.usd).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>





                <div className="bitcoin-payment my-3 rounded-xl ">
                  <Btcpayment
                    formErrors={formErrors}
                    mssg={mssg}
                    loading={loading}
                    setLoading={setLoading}
                    handleInputChange={handleInputChange}
                    handleSubmit={handleSubmit}
                    formData={formData}
                    btcFilled={btcFilled}
                    setBtcFilled={setBtcFilled}
                    email={email}
                    formSubmitted={formSubmitted}
                    resetFormData={resetFormData}
                  />
                </div>

              </div>
            </div>
          </>

        </div>
      )}
    </>
  );
}
