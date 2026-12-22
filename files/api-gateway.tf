# The way in for the mobile and web channels.
# AWS WAF does not attach to an HTTP API, so CloudFront with the web ACL stands in front of it,
# and the default address of the API is switched off so nobody can walk around the filter.

resource "aws_apigatewayv2_api" "banking" {
  name                         = "banking-core-api"
  protocol_type                = "HTTP"
  disable_execute_api_endpoint = true

  cors_configuration {
    allow_origins = ["https://banking.example.com"]
    allow_methods = ["GET", "POST"]
    allow_headers = ["authorization", "content-type"]
    max_age       = 300
  }
}

# Every call carries a token from the identity provider.
resource "aws_apigatewayv2_authorizer" "oidc" {
  api_id           = aws_apigatewayv2_api.banking.id
  name             = "identity-provider"
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]

  jwt_configuration {
    issuer   = "https://id.banking.example.com"
    audience = ["banking-core-api"]
  }
}
