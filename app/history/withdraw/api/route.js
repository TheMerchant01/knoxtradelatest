import { NextResponse } from "next/server";
import UserModel from "../../../../mongodbConnect";

export async function POST(request) {
  const {
    email,
    withdrawMethod,
    withdrawalAccount,
    amount,
    transactionStatus,
  } = await request.json();
  const lowerEmail = email.toLowerCase();
  const id = crypto.randomUUID();
  try {
    // Search for the user with the provided email
    const user = await UserModel.findOne({ email: lowerEmail });

    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" });
    }

    // Generate current date in the desired format
    const currentDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Create a new withdrawal entry object
    const withdrawalEntry = {
      id,
      dateAdded: currentDate,
      withdrawMethod,
      withdrawalAccount,
      amount,
      transactionStatus,
    };

    // Push the new withdrawal entry to the user's withdrawalHistory array
    user.withdrawalHistory.push(withdrawalEntry);

    // Save the changes to the user
    await user.save();

    const transporter = nodemailer.createTransport({
      service: "Hostinger",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Define email options
    const mailOptions = {
      from: "Knox Trade Vault Pro <support@knoxtradevaultgroup.org>",
      to: email,
      subject: "Withdrawal Confirmation",
      html: `
        <p>Hello,</p>
        <p>Please confirm the withdrawal of $${amount} by using ${withdrawMethod} as at ${currentDate}. Please do well to verify</p>
        <p>Thank you for using our platform</p>`,
    };

    // Send the email asynchronously
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log("Email sent:", info.response);
    } catch (error) {
      console.error("Error sending email:", error);
    }

    return NextResponse.json({
      success: true,
      message: user.withdrawalHistory,
      id,
      date: currentDate,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: "An error occurred: " + error,
    });
  }
}
