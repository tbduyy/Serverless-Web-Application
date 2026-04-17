import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, DeleteCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || "TasksTable";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://d1abc123.cloudfront.net";

export const createTask = async (event) => {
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

export const deleteTask = async (event) => {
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

export const getTasks = async (event) => {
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

export const updateTask = async (event) => {
    try {
        const taskId = event.pathParameters?.id;
        const body = JSON.parse(event.body || "{}");
        // Supporting status updates for the task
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

// Monolithic handler to route to the appropriate function
export const handler = async (event) => {
    const httpMethod = event.httpMethod || event.requestContext?.http?.method;
    
    try {
        switch (httpMethod) {
            case 'GET':
                return await getTasks(event);
            case 'POST':
                return await createTask(event);
            case 'PUT':
            case 'PATCH':
                return await updateTask(event);
            case 'DELETE':
                return await deleteTask(event);
            default:
                return {
                    statusCode: 405,
                    headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
                    body: JSON.stringify({ message: `Unsupported method: ${httpMethod}` })
                };
        }
    } catch (error) {
        console.error("Error in handler router:", error);
        return {
            statusCode: 500,
            headers: { "Access-Control-Allow-Origin": ALLOWED_ORIGIN },
            body: JSON.stringify({ message: "Internal Server Error" }),
        };
    }
};
