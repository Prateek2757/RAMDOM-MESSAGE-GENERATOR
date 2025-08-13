import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import connect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { User } from "next-auth";

export async function POST(request: Request) {
  await connect();

  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;

  if (!session || !session.user) {
    return Response.json(
      {
        success: false,
        message: "not Authorize user",
      },
      { status: 401 }
    );
  }

  const userId = user._id;
  const { acceptMessages } = await request.json();

  try {
    const updateUser = await UserModel.findByIdAndUpdate(
      userId,
      { isAcceptingMessage: acceptMessages },
      { new: true }
    );

    if (!updateUser) {
      return Response.json(
        {
          success: false,
          message: "failed to update user ",
        },
        {
          status: 501,
        }
      );
    }

    return Response.json(
      {
        status: true,
        message: " user Updated successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error TO update user to accept message");
    console.log(error);

    return Response.json(
      {
        success: false,
        message: "Error updating user ",
      },
      {
        status: 401,
      }
    );
  }
}

export async function GET() {
  await connect();

  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;

  if (!session || !user) {
    return Response.json(
      {
        success: false,
        message: "user not authenticated",
      },
      {
        status: 500,
      }
    );
  }

  const userId = user._id;

  try {
    const foundUser = await UserModel.findById(userId);
    if (!foundUser) {
      return Response.json(
        {
          success: false,
          message: "user not found",
        },
        { status: 501 }
      );
    }

    return Response.json(
      {
        success: true,
        isAcceptingMessage: foundUser.isAcceptingMessage,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.log("Error TO update user to accept message");
    console.log(error);

    return Response.json(
      {
        success: false,
        message: "Error in geting message acceptance ",
      },
      {
        status: 401,
      }
    );
  }
}
