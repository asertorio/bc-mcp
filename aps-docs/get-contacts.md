GET	contacts/{contactId}
Retrieves information about a specific contact at the user’s company. Contacts represent the relationship between a user’s company and an invited bidder’s office (not the bidder’s company).

Note that this relationship is updated only once per 24 hour period and is not meant to be used for real time reporting.

Resource Information
Method and URI	
GET	https://developer.api.autodesk.com/construction/buildingconnected/v2/contacts/{contactId}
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
contactId
string
The ID of the contact.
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
id
string
The unique ID of the contact. This represents the relationship between your company and the bidder company’’s office and is not universally unique, unlike company ID or office ID.’
Max length: 24

isRemoved
boolean
Indicates whether this contact has been removed. Possible values:
true: The contact has been removed.
false: The contact is still available.
officeId
string
The unique ID of the office.
Max length: 24

officeName
string
The name of the office.
officePhone
string
The phone number of the office.
location
object
The structured address details for a location.
averageRating
number
Average start rating for this contact.
qualification
object
Details about the qualifications of the bidder.
stats
object
Information about the user’s historical bidding relationship with the contact. These values represent activity from the beginning of the relationship.
company
object
Information about a company.
updatedAt
datetime: ISO 8601
The date and time that the contact information was last updated, in ISO 8601 format.
Example
OK

Request
curl -v 'https://developer.api.autodesk.com/construction/buildingconnected/v2/contacts/:contactId' \
  -H 'Authorization: Bearer AuIPTf4KYLTYGVnOHQ0cuolwCW2a'
Response
{
  "id": "543187957b8ed9afd1cd6730",
  "isRemoved": false,
  "officeId": "5cd1269718dadedbbe76a710",
  "officeName": "San Francisco Office",
  "officePhone": "555-555-5555",
  "location": {
    "country": "US",
    "state": "CA",
    "streetName": "California St.",
    "streetNumber": "600",
    "suite": "6th Floor",
    "city": "San Francisco",
    "zip": "94108",
    "complete": "600 California St., 6th Floor, San Francisco, CA 94108",
    "coords": {
      "lat": -122.4069826,
      "lng": 37.7929546
    },
    "precisionLevel": 10
  },
  "averageRating": 3,
  "qualification": {
    "qualificationStatus": "APPROVED",
    "expiresAt": "2017-01-01T08:00:00.000Z",
    "updatedAt": "2016-01-01T08:00:00.000Z",
    "pqRelationshipId": "59d2b7f90675250927442cbe",
    "gcCurrency": "USD",
    "projectLimit": 50000,
    "summary": "Some notes",
    "totalLimit": 500000,
    "submissionStatus": "SUBMITTED"
  },
  "stats": {
    "awardedCount": 16,
    "submittedCount": 34,
    "biddingCount": 50,
    "declinedCount": 10,
    "invitedCount": 100,
    "viewedCount": 70
  },
  "company": {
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
  "updatedAt": "2022-08-17T23:07:16.083Z"
}