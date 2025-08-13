import connect from "@/lib/dbConnect";
import verifySchema from "../../../schemas/verifySchema";
import UserModel from "@/model/User";

export async function POST(request: Request) {
  await connect();

  try {
    // Parse the JSON body from the request
    const { username ,code } = await request.json();

    //const codeZod = { verifySchema: code };

    // Validate the object using Zod
    const userDetailResult = verifySchema.safeParse({ code });
     
     
    // Handle validation errors
    if (!userDetailResult.success) {
      // Collect and format error messages
      const codeErrors = userDetailResult.error.issues
        .map((issue) => issue.message)
        .join(", ");
      return new Response(
        JSON.stringify({
          success: false,
          message: `Validation error: ${codeErrors}`,
        }),
        {
          status: 400, // Bad Request
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Extract the validated code
    const { code: verifyCodeUsingZod } = userDetailResult.data;

    // Decode the username
    const decodedUsername = decodeURIComponent(username);

    const user = await UserModel.findOne({ username: decodedUsername }).select(
      "+isVerfied"
    );

    console.log(decodedUsername);
    //console.log(user.email);

    // Handle case where user is not found
    if (!user) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "User not found",
        }),
        {
          status: 404, // Not Found
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Check if the code is valid and not expired
    const isCodeValid = user.verifyCode === verifyCodeUsingZod;
    const isCodeNotExpired = new Date(user.verifyCodeExpiry) > new Date();
    console.log(verifyCodeUsingZod);
    console.log(user.verifyCode)
    console.log(user.isVerfied);

    // Handle verification success
    if (isCodeValid && isCodeNotExpired) {
      console.log(verifyCodeUsingZod);

      user.isVerfied = true; // Update verification status
      await user.save(); // Save changes to the database
      console.log("User verified status updated:", user.isVerified);
      return new Response(
        JSON.stringify({
          success: true,
          message: "User verified successfully",
        }),
        {
          status: 200, // OK
          headers: { "Content-Type": "application/json" },
        }
      );
    } else if (!isCodeNotExpired) {
      // Handle case where code is expired
      return new Response(
        JSON.stringify({
          success: false,
          message: "Code is expired, please sign up again",
        }),
        {
          status: 410, // Gone
          headers: { "Content-Type": "application/json" },
        }
      );
    } else {
      // Handle case where code is invalid
      return new Response(
        JSON.stringify({
          success: false,
          message: "Code is not valid",
        }),
        {
          status: 403, // Forbidden
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  } catch (error) {
    // Handle unexpected errors
    console.error("Error verifying user:", error);

    return new Response(
      JSON.stringify({
        success: false,
        message: "Error verifying user",
      }),
      {
        status: 500, // Internal Server Error
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
