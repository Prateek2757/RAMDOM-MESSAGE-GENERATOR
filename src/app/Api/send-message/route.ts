import connect from "@/lib/dbConnect";
import UserModel from "@/model/User";

export async function POST(request: Request) {
  await connect();
  console.log("DB Connected");

  try {
    // 1️⃣ Extract JSON data from the request
    const { username, data } = await request.json();
    console.log("Received Data:", { username, data });

    // 2️⃣ Validate if username and data exist
    if (!username || !data) {
      return Response.json(
        { success: false, message: "Invalid request data" },
        { status: 400 }
      );
    }

    // 3️⃣ Find the user in the database
    const user = await UserModel.findOne({ username });
    if (!user) {
      return Response.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // 4️⃣ Check if the user is accepting messages
    if (!user.isAcceptingMessage) {
      return Response.json(
        { success: false, message: "User is not accepting messages" },
        { status: 403 }
      );
    }

    // 5️⃣ Add the message to the user's messages array
    const newMessage = { content: data.message, createdAt: new Date() };
    user.messages.push(newMessage);
    await user.save();

    // 6️⃣ Send response back to frontend
    return Response.json(
      { success: true, message: "Message sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error:", error);
    return Response.json(
      { success: false, message: "Error updating user" },
      { status: 500 }
    );
  }
}
