import  connect  from "@/lib/dbConnect";
import { z } from "zod";
import { usernameValidation } from "../../../schemas/signupSchema";
import UserModel from "@/model/User";

const userNAmeQuerySchema = z.object({
  username: usernameValidation,
});

export async function GET(request: Request) {
  await connect();
  try {
    //we cannot write random names while destructuring something
    const { searchParams } = new URL(request.url);
    //we use curly brashes for object
    const queryParam = {
      username: searchParams.get("username"),
    };
    //validate with Zod
    const result = userNAmeQuerySchema.safeParse(queryParam);
    //console.log(result)

    if (!result.success) {
      const userNameErrors = result.error.format().username?._errors || [];
      return Response.json(
        {
          success: false,
          message: ` ${userNameErrors}`,
        },
        {
          status: 404,
        }
      );
    }
    const { username } = result.data;

    const existingVerifiedUser = await UserModel.findOne({
      username,
      isVerfied: true,
    });

    if (existingVerifiedUser) {
      return Response.json(
        {
          success: false,
          message: "User Name Already Taken",
        },
        {
          status: 500,
        }
      );
    }
    return Response.json(
      {
        success: true,
        message: "username is available",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error Checking USer Name");
    console.log(error);
    
    return Response.json(
      {
        success: false,
        message: "Error Checking USername",
      },
      {
        status: 500,
      }
    );
  }
}
