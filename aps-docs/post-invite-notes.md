POST	invite-notes
Adds a new note to the specified invite. Invite notes are internal comments visible to the project team and are not shared with the invited bidder.

Resource Information
Method and URI	
POST	https://developer.api.autodesk.com/construction/buildingconnected/v2/invite-notes
Authentication Context	
User context required
Required OAuth Scopes	
data:write
Data Format	
JSON
Request
Headers
Authorization*
string
Must be Bearer <token>, where <token> is a three-legged access token obtained via an Authorization Code flow or a Secure Service Account (SSA) flow.
The SSA flow is designed for headless server-to-server operations. While it functions like a two-legged flow (no user interaction), it is classified as three-legged because it preserves user context.

Content-Type*
string
Must be application/json
* Required
Request
Body Structure
note*
string
Internal memo for tracking the progress of this bid invitation.
Max length: 65536

inviteId*
string
The ID of the invite the note will be associated with.
Max length: 24

* Required
Response
HTTP Status Code Summary
201
Created
Created
400
Bad Request
The parameters of the requested operation are invalid.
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
Header (201)
Location
string
The created resource’s location.
Response
Body Structure (201)
 Expand all
id
string
The unique ID of the note.
Max length: 24

projectId
string
The ID of the BuildingConnected project the note is under.
Max length: 24

bidPackageId
string
The ID of the bid package the note is under.
Max length: 24

inviteId
string
The ID of the invite the note is associated with.
Max length: 24

currentAccLinkedProjectId
string
The project ID of the Forma project currently linked to from this invites’s BuildingConnected project.
bidderCompany
object
The company that the note is regarding.
createdAt
datetime: ISO 8601
The date and time that the note was created, in ISO 8601 format.
createdBy
object
Information for a given user on BuildingConnected.
note
string
Internal memo for tracking the progress of this bid invitation.
Example
Created

Request
curl -v 'https://developer.api.autodesk.com/construction/buildingconnected/v2/invite-notes' \
  -X 'POST' \
  -H 'Authorization: Bearer AuIPTf4KYLTYGVnOHQ0cuolwCW2a' \
  -H 'Content-Type: application/json' \
  -d '{
        "note": "I called the client on Monday and they said they will submit their bid late.",
        "inviteId": ""
      }'
Show More
Response
{
  "id": "59d2bd7440b36a0da258f24f",
  "projectId": "59d2bd7440b36a0da258f25a",
  "bidPackageId": "59d2bd7440b36a0da258f23b",
  "inviteId": "59d2bd7440b36a0da258f1d5",
  "currentAccLinkedProjectId": "00f1b796-293a-4c1e-9474-f09711011426",
  "bidderCompany": {
    "id": "59d2bd7440b36a0da258f24f"
  },
  "createdAt": "2014-09-25T19:00:00.000Z",
  "createdBy": {
    "id": "5d8104b87e392d56e1e4b4ca",
    "firstName": "First",
    "lastName": "Last",
    "email": "email@example.com",
    "avatarImageUrl": "https://www.example.com/"
  },
  "note": "I called the client on Monday and they said they will submit their bid late."
}