GET	bids/{bidId}/plugs
Retrieves a list of all of the specified bid’s plugs. A plug is the adjusted value of a bid line item, created using the bid leveling form.

Note that the plug is associated with a particular bid line item using the lineItemFingerprint object.

Resource Information
Method and URI	
GET	https://developer.api.autodesk.com/construction/buildingconnected/v2/bids/{bidId}/plugs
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
Details of the plugs applied to the specified bid. A plug is an adjusted value of a bid line item, created using BuildingConnected bid leveling.
Example
OK

Request
curl -v 'https://developer.api.autodesk.com/construction/buildingconnected/v2/bids/:bidId/plugs' \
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