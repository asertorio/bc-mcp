GET	bid-packages
Retrieves a list of the bid packages a user has access to. By default, only bid packages owned by the requesting user’s company are provided. This endpoint will additionally return bid packages on projects owned by other companies when the includeExternal parameter is provided.

A bid package comprises a scope of work, and has several values that are independent from the project to which it belongs: date values, separate files options, and publication states.

Invites are created for each bidder when a bid package is published or whenever a new bidder is added to a published bid package. These invites create corresponding opportunities on Bid Board Pro, and they inherit a combination of values from the bid package and the project.

Resource Information
Method and URI	
GET	https://developer.api.autodesk.com/construction/buildingconnected/v2/bid-packages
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
filter[updatedAt]
string
The required range of dates and times during which the last update must have been made to the objects returned in the response, in ISO 8601 format.
A single date and time takes this format: YYYY-MM-DDThh:mm:ss.SSSZ, A date and time range takes this format: YYYY-MM-DDThh:mm:ss.SSSZ..YYYY-MM-DDThh:mm:ss.SSSZ. Range queries can be closed or open in either direction: YYYY-MM-DDThh:mm:ss.SSSZ.. or ..YYYY-MM-DDThh:mm:ss.SSSZ.

filter[currentAccLinkedProjectId]
string
The ID of a Forma project with which the objects returned in the response are associated with BuildingConnected projects that are linked to this Forma Project.
filter[state]
array: string
A comma separated list of states. Only bid packages with a state matching one in the list will be returned in the response.
includeExternal
string
Whether to include bid packages from external companies in the response. Possible values: true: External bid packages are included. false: (Default) External bid packages are not included. Note that this filter can be used only with filter[projectId] or filter[currentAccLinkedProjectId].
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
The details of the BuildingConnected Pro bid packages created by the current user’s company.
Example
OK

Request
curl -v 'https://developer.api.autodesk.com/construction/buildingconnected/v2/bid-packages?filter[updatedAt]=2020-05-01T06:00:00.000Z..&filter[currentAccLinkedProjectId]=00f1b796-293a-4c1e-9474-f09711011426' \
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
      "id": "590dd127b359f408f190b5a7",
      "projectId": "590dd127b319f408f190b3b8",
      "name": "Concrete",
      "leadUserId": "5d8104b87e392d56e1e4b4ca",
      "number": "03",
      "keywords": [
        "Concrete"
      ],
      "estimatedCost": 100000,
      "instructions": "Instruction about bid",
      "state": "PUBLISHED",
      "createdAt": "2014-09-25T19:00:00.000Z",
      "updatedAt": "2014-09-26T16:00:00.000Z",
      "publishedAt": "2014-09-25T19:00:00.000Z",
      "bidsDueAt": "2014-09-25T19:00:00.000Z",
      "endsAt": "2014-09-25T19:00:00.000Z",
      "rfisDueAt": "2014-09-25T19:00:00.000Z",
      "startsAt": "2014-09-25T19:00:00.000Z",
      "jobWalkAt": "2014-09-25T19:00:00.000Z",
      "bidAdminUnsealed": true,
      "bidAdminUnsealedAt": "2022-09-25T19:00:00.000Z",
      "currentAccDocsFolderId": "urn:adsk.wipprod:fs.folder:co.9g7HeA2wRqOxLlgLJ40UGQ",
      "currentAccLinkedProjectId": "00f1b796-293a-4c1e-9474-f09711011426",
      "currentAccLinkedHubId": "28b0d8b3-4730-4f4f-8bad-4a2a5d75ed26",
      "useProjectBidsDueAt": false,
      "useProjectEndsAt": false,
      "useProjectJobWalkAt": false,
      "useProjectRfisDueAt": false,
      "useProjectStartsAt": false,
      "awardedLeveledTotal": 10000,
      "awardedCompany": {
        "id": "51bea397f5846f95994b1da7",
        "name": "Gr8 Builders",
        "avatarImageUrl": "https://www.example.com/",
        "businessType": [
          "Subcontractor"
        ],
        "website": "https://www.example.com",
        "laborType": [
          "Union"
        ],
        "enterpriseType": [
          "Disadvantaged Business Enterprise (DBE)"
        ],
        "companyTags": [
          "example_tag"
        ],
        "certificates": [
          {
            "id": "627074db25c97830ad3ea8c8",
            "type": {
              "id": "59d2bd7440b36a0da258f24d",
              "name": "Disadvantaged Business Enterprise (DBE)"
            },
            "agency": {
              "id": "611d794f7f063800a7274d46",
              "name": "United States Department of Transportation",
              "website": "https://www.transportation.gov/civil-rights/disadvantaged-business-enterprise"
            },
            "number": "12345",
            "expiresAt": "2014-10-03T19:00:00.000Z",
            "fileName": "certificate.pdf"
          }
        ]
      },
      "awardedBidId": "5d8104b87e392d56e1e4b4ca",
      "bidFormId": "60f7c8e2b4d1c9001c8e4b2a"
    }
  ]
}