import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || "TasksTable";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://d1abc123.cloudfront.net";

export const handler = async (event) => {
    try {
        const taskId = event.pathParameters?.id;
        const body = JSON.parse(event.body || "{}");
        const newStatus = body.status;

        if (!taskId || !newStatus) {
            return {
                statusCode: 400,
                headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
                body: JSON.stringify({ message: "Missing taskId in path or status in body" }),
            };
        }

        const command = new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { taskId: taskId },
            UpdateExpression: "set #status = :s",
            ExpressionAttributeNames: {
                "#status": "status"
            },
            ExpressionAttributeValues: {
                ":s": newStatus
            },
            ReturnValues: "ALL_NEW"
        });

        const response = await docClient.send(command);

        return {
            statusCode: 200,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify(response.Attributes),
        };
    } catch (error) {
        console.error("Error updating task:", error);
        return {
            statusCode: 500,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify({ message: "Internal Server Error" }),
        };
    }
};
