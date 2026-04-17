# Role 1: Technical Documentation

## 1. Request Flow

The architecture of our application guarantees total serverless operations without a public-facing backend infrastructure. The flow of a typical user request (e.g. creating a task) traverses the following steps:

1. **Browser**: The user fills out the HTML form. The client-side vanilla JavaScript executes a `fetch()` request (e.g., `POST /tasks`).
2. **CloudFront**: For static frontend files (HTML/CSS/JS), CloudFront serves requests over the CDN edge locations, directly sourcing from a private S3 bucket authenticated via Origin Access Control (OAC). However, API HTTP calls bypass the caching edge and hit the API Gateway directly.
3. **API Gateway**: Acts as the frontend for our backend logic. It sits at the edge of the AWS network, receiving the RESTful HTTP request. Here, rate limiting (throttling) and CORS policies are applied before triggering the backend.
4. **AWS Lambda**: The API Gateway triggers an event-driven AWS Lambda execution. The Node.js Lambda function unpacks the JSON request, validates the input, and structures a DynamoDB operation using AWS SDK v3. Crucially, this Lambda function is deployed *inside* our Custom VPC (via `VpcConfig`).
5. **VPC Gateway Endpoint**: Because the Lambda resides in a private subnet and does not have a NAT Gateway to reach the public internet, its call to DynamoDB routes entirely over the AWS internal backbone via a VPC Gateway Endpoint. This fulfills the zero-cost secure architecture requirement.
6. **Amazon DynamoDB**: The NoSQL database successfully executes the operation (e.g., a `PutItem` command to insert the Task) using the `taskId` as partition key and saves it securely. The database responds with a success status.
7. **Response**: The confirmation propagates rapidly backwards from DynamoDB -> Lambda -> API Gateway -> Browser, where the UI dynamically updates to show the new task.

## 2. Serverless Auto-Scaling

In traditional architectures, developers must manually configure and manage Application Load Balancers (ALB) alongside groups of virtual machines (EC2 Auto Scaling Groups) to handle varying traffic. The serverless paradigm natively solves this problem:

*   **API Gateway as Native Load Balancer**: API Gateway effortlessly and natively balances incoming HTTP requests simultaneously. There is no ALB to configure or pay for because serverless load-balancing logic and connection mapping is fully managed by AWS at the API Gateway level. It can manage thousands of concurrent requests seamlessly out of the box.
*   **Lambda Concurrent Scaling**: When traffic spikes and API Gateway sends more requests, AWS Lambda automatically provisions fresh execution environments (containers) to handle them in parallel. Since the Lambda functions are **stateless**, each request does not rely on a persistent connection or local state, meaning AWS can spin up 0 to N concurrent instances precisely matching demand.
*   **Cost Control**: We bound the maximum concurrent instances of Lambda to `50` (Reserved Concurrency) to avoid accidental runaway costs, keeping our architecture safely within the AWS Free Tier.
