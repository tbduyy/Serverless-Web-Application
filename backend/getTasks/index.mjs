import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || "TasksTable";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://d1abc123.cloudfront.net";

export const handler = async (event) => {
    try {
        const userId = event.queryStringParameters?.userId;
        
        if (!userId) {
            return {
                statusCode: 400,
                headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
                body: JSON.stringify({ message: "Missing userId query parameter" }),
            };
        }

        const command = new QueryCommand({
            TableName: TABLE_NAME,
            IndexName: "userId-index",
            KeyConditionExpression: "userId = :uid",
            ExpressionAttributeValues: {
                ":uid": userId,
            },
        });

        const response = await docClient.send(command);

        return {
            statusCode: 200,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify(response.Items || []),
        };
    } catch (error) {
        console.error("Error retrieving tasks:", error);
        return {
            statusCode: 500,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify({ message: "Internal Server Error" }),
        };
    }
};
