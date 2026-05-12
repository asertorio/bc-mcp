GET	invite-notes
Retrieves a list of invite notes. These notes are internal memos for tracking the progress of the invite.

At least one of the filters filter[projectId] or filter[currentAccLinkedProjectId] must be provided.

This endpoint will additionally return invite notes on projects owned by external companies when the includeExternal parameter is provided

Resource Information
Method and URI	
GET	https://developer.api.autodesk.com/construction/buildingconnected/v2/invite-notes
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
Query String Parameters
cursorState
string
An opaque cursor token that identifies where the next page of paginated results should start. It’s returned in each paginated response so that it can be provided in the next request to continue paginated results. If a paginated response contains no cursorState value, there are no further pages to return.
Omit this parameter to initiate a paginated request or to restart pagination.

limit
int
The maximum number of records that the endpoint may return per page.
Note that a returned page may contain fewer records than the limit under either of these conditions:

There are fewer records found than the limit value.
The last page of a set is returned.
Default value: 100

filter[projectId]
string
The ID of a project with which the objects returned in the response must be associated.
filter[bidPackageId]
string
The ID of a bid package with which the objects returned in the response must be associated.
filter[inviteId]
string
The ID of a invite with which the objects returned in the response must be associated.
filter[currentAccLinkedProjectId]
string
The ID of a Forma project with which the objects returned in the response are associated with BuildingConnected projects that are linked to this Forma Project.
filter[bidderCompanyId]
string
The ID of a bidder company with which the objects returned in the response must be associated.
includeExternal
boolean
Whether to include invite notes from external companies in the response. Possible values: true: External invite notes are included. false: (Default) External invite notes are not included. Note that this filter can be used only with filter[currentAccLinkedProjectId] or filter[projectId].
Response
HTTP Status Code Summary
200
OK
OK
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
Body Structure (200)
 Expand all
pagination
object
The pagination details of a response.
results
array: object
Notes for invites.
Example
OK

Request
curl -v 'https://developer.api.autodesk.com/construction/buildingconnected/v2/invite-notes?filter[currentAccLinkedProjectId]=00f1b796-293a-4c1e-9474-f09711011426' \
  -H 'Authorization: Bearer AuIPTf4KYLTYGVnOHQ0cuolwCW2a'
Response
{
  "pagination": {
    "limit": 100,
    "cursorState": "eyJsaW1pdCI6MjUsIm9mZnNldCI6MjV9",
    "nextUrl": "https://developer.api.autodesk.com/construction/buildingconnected/v2/projects?cursorState=eyJsaW1pdCI6MjUsIm9mZnNldCI6MjV9"
  },
  "results": [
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
  ]
}