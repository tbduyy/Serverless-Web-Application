import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, DeleteCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || "TasksTable";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://d1abc123.cloudfront.net";

export const handler = async (event) => {
    try {
        const taskId = event.pathParameters?.id;

        if (!taskId) {
            return {
                statusCode: 400,
                headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
                body: JSON.stringify({ message: "Missing taskId in path" }),
            };
        }

        const command = new DeleteCommand({
            TableName: TABLE_NAME,
            Key: { taskId: taskId }
        });

        await docClient.send(command);

        return {
            statusCode: 200,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify({ message: "Task deleted successfully" }),
        };
    } catch (error) {
        console.error("Error deleting task:", error);
        return {
            statusCode: 500,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify({ message: "Internal Server Error" }),
        };
    }
};
