GET	bids/{bidId}
Retrieves the specified bid. A bid is a proposal submitted by a bidder in response to an invitation to bid on a project’s bid package.

Resource Information
Method and URI	
GET	https://developer.api.autodesk.com/construction/buildingconnected/v2/bids/{bidId}
Authentication Context	
User context required
Required OAuth Scopes	
data:read
Data Format	
JSON
Request
Headers
Authorization*
string
Must be Bearer <token>, where <token> is a three-legged access token obtained via an Authorization Code flow or a Secure Service Account (SSA) flow.
The SSA flow is designed for headless server-to-server operations. While it functions like a two-legged flow (no user interaction), it is classified as three-legged because it preserves user context.

* Required
Request
URI Parameters
bidId
string
The unique ID of the bid.
Response
HTTP Status Code Summary
200
OK
OK
400
Bad Request
The parameters of the requested operation are invalid or there are missing line items.
401
Unauthorized
The provided bearer token is not valid.
403
Forbidden
The user or service represented by the bearer token does not have permission to perform this operation.
404
Not Found
The requested resource could not be found.
429
Too Many Requests
Rate limit exceeded; wait some time before retrying. The ‘Retry-After’ header might provide the amount of the time to wait.
500
Internal Server Error
An unknown error occurred on the server.
Response
Body Structure (200)
 Expand all
id
string
The unique bid ID.
Max length: 24

projectId
string
Unique ID of the project to which the bid is applied.
Max length: 24

bidPackageId
string
The unique ID of the bid package associated with the bid.
Max length: 24

inviteId
string
The unique ID of the invite associated with the bid.
Max length: 24

bidderCompanyId
string
The unique ID of the bidding company.
Max length: 24

currentAccLinkedProjectId
string
The project ID of the Forma project currently linked to from this bid’s BuildingConnected project.
creatorType
enum:string
Indicates whether the bid creator was the project host or the bidder. Possible values:
HOST: The team that owns the project being bid on. This includes bids created using the BuildingConnected API.
BIDDER: An individual bidder on the project.
notes
string
Notes provided on the proposal.
total
number
A numeric value representing the total cost of the proposal not including any plugs, alternates, or other extra cost items. Combine this value with the project’s defaultCurrency to determine the monetary value of the proposal.
leveledTotal
number
A numeric value representing the total cost of the proposal after bid levelling modifications are included. Combine this value with the project’s defaultCurrency to determine the leveled monetary value of the proposal.
createdAt
datetime: ISO 8601
The date and time that the bid was created, in ISO 8601 format.
updatedAt
datetime: ISO 8601
The date and time that the bid was last updated, in ISO 8601 format.
submittedAt
datetime: ISO 8601
The date and time that the bid was submitted, in ISO 8601 format.
attachments
array: string
An array of IDs of the files that are attached to the bid proposal. These IDs can be used with the GET bids/:bidId/attachments/:attachmentId endpoint to obtain additional information about the file, including a signed download URL.
Max 50 attachmemts per bid.

revision
number
The revision number of the bid. The first bid submitted by the bidder for a given bid package has a revision number of 0 (zero). Each time the bidder submits an updated bid, the new bid’s revision number is incremented by one.
createdBy
string
The user ID of the user who created the bid. This bidder can be a internal user or an invitee.
Max length: 24

submittedBy
string
The user ID of the user who submitted the bid. This bidder can be a internal user or an invitee.
Max length: 24

lineItems
object
An array of line items that comprise the bid.
Max 100 line items per page.

plugs
object
An array of plugs (adjustments) in the bid, which were applied on the Bid Levelling tab of BuildingConnected Pro.
Max 100 plugs per page.

Example
OK

Request
curl -v 'https://developer.api.autodesk.com/construction/buildingconnected/v2/bids/:bidId' \
  -H 'Authorization: Bearer AuIPTf4KYLTYGVnOHQ0cuolwCW2a'
Response
{
  "id": "611ee35b3935e500a8b18c8a",
  "projectId": "59d2bd7440b36a0da258f24d",
  "bidPackageId": "590dd127b359f408f190b5a7",
  "inviteId": "590dd527b359f408f191b5b6",
  "bidderCompanyId": "51bea397f5846f95994b1da7",
  "currentAccLinkedProjectId": "00f1b796-293a-4c1e-9474-f09711011426",
  "creatorType": "BIDDER",
  "notes": "Notes about bid",
  "total": 5000,
  "leveledTotal": 10000,
  "createdAt": "2021-08-19T23:07:16.083Z",
  "updatedAt": "2021-08-19T23:07:16.083Z",
  "submittedAt": "2021-08-19T23:08:32.075Z",
  "attachments": [
    "60cea42b3934f500a8b29c7b"
  ],
  "revision": 0,
  "createdBy": "5d8104b87e392d56e1e4b4ca",
  "submittedBy": "5d8104b87e392d56e1e4b4ca",
  "lineItems": {
    "pagination": {
      "limit": 100,
      "cursorState": "eyJsaW1pdCI6MjUsIm9mZnNldCI6MjV9",
      "nextUrl": "https://developer.api.autodesk.com/construction/buildingconnected/v2/projects?cursorState=eyJsaW1pdCI6MjUsIm9mZnNldCI6MjV9"
    },
    "results": [
      {
        "id": "53811754d3a604966df72247",
        "type": "COST_BREAKDOWN",
        "description": "Duct Insulation",
        "section": "Furnish & Install",
        "isRequired": true,
        "isCustom": false,
        "unit": "HOURS",
        "code": "D2",
        "quantity": 10,
        "isQuantityFixed": true,
        "unitCost": 500,
        "value": 10000
      }
    ]
  },
  "plugs": {
    "pagination": {
      "limit": 100,
      "cursorState": "eyJsaW1pdCI6MjUsIm9mZnNldCI6MjV9",
      "nextUrl": "https://developer.api.autodesk.com/construction/buildingconnected/v2/projects?cursorState=eyJsaW1pdCI6MjUsIm9mZnNldCI6MjV9"
    },
    "results": [
      {
        "id": "5f8104b87e392d56e1e4b4ad",
        "quantity": 20,
        "unitCost": 500,
        "value": 10000,
        "createdBy": "5f8104b87e392d56e1e4f7ad",
        "updatedBy": "5f8104b87e392d56e1e4f7ad",
        "createdAt": "2021-08-19T23:07:16.083Z",
        "updatedAt": "2021-08-20T23:07:16.083Z",
        "lineItemFingerprint": {
          "type": "COST_BREAKDOWN",
          "description": "duct insulation",
          "section": "furnish & install",
          "unit": "HOURS",
          "code": "d2"
        }
      }
    ]
  }
}