GET	bids
Retrieves a list of bids the requesting user has access to. By default, only bids received by the requesting user’s company will be returned. This endpoint will additionally return bids received on projects owned by external companies when the includeExternal parameter is provided.

Bids are a combination of two sets of data: a proposal and levelled bid information. Proposals can be submitted by the project host or by a bidder. Bids can then be levelled on the BuildingConnected bid levelling tab. Plugs indicate the adjustments made by bid levelling. Bids have a many-to-one relationship with invites.

Resource Information
Method and URI	
GET	https://developer.api.autodesk.com/construction/buildingconnected/v2/bids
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
The BuildingConnected ID of a bidding company that must have submitted the bids that are returned in the response.
filter[updatedAt]
string
The required range of dates and times during which the last update must have been made to the objects returned in the response, in ISO 8601 format.
A single date and time takes this format: YYYY-MM-DDThh:mm:ss.SSSZ, A date and time range takes this format: YYYY-MM-DDThh:mm:ss.SSSZ..YYYY-MM-DDThh:mm:ss.SSSZ. Range queries can be closed or open in either direction: YYYY-MM-DDThh:mm:ss.SSSZ.. or ..YYYY-MM-DDThh:mm:ss.SSSZ.

onlyLatestRevision
boolean
Whether to return only the latest revision of bids from an invited company. Possible values:
true: Only the latest revisions of bids are returned.
false: (Default) All revisions of bids are returned.
includeExternal
boolean
Whether to include bids from external companies in the response. Possible values:
true: External bids are included.
false: (Default) External bids are not included.
Note that this filter can be used only with filter[currentAccLinkedProjectId] or filter[projectId] or filter[bidPackageId] or filter[inviteId].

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
Information about the returned bids.
Example
OK

Request
curl -v 'https://developer.api.autodesk.com/construction/buildingconnected/v2/bids?filter[currentAccLinkedProjectId]=00f1b796-293a-4c1e-9474-f09711011426&filter[updatedAt]=2020-05-01T06:00:00.000Z..' \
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
  ]
}