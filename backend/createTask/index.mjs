import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || "TasksTable";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://d1abc123.cloudfront.net";

export const handler = async (event) => {
    try {
        const body = JSON.parse(event.body || "{}");
        
        if (!body.title || !body.dueDate || !body.userId) {
            return {
                statusCode: 400,
                headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
                body: JSON.stringify({ message: "Missing required fields: title, dueDate, or userId" }),
            };
        }

        const taskId = randomUUID();
        const newTask = {
            taskId: taskId,
            userId: body.userId,
            title: body.title,
            description: body.description || "",
            priority: body.priority || "medium",
            dueDate: body.dueDate,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        const command = new PutCommand({
            TableName: TABLE_NAME,
            Item: newTask
        });

        await docClient.send(command);

        return {
            statusCode: 201,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify(newTask),
        };
    } catch (error) {
        console.error("Error creating task:", error);
        return {
            statusCode: 500,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify({ message: "Internal Server Error" }),
        };
    }
};
