# The way in for the mobile and web channels.
# AWS WAF does not attach to an HTTP API, so CloudFront with the web ACL stands in front of it,
# and the default address of the API is switched off. Your own domain for the API can still be called
# directly, so let CloudFront add a secret header, and refuse a call that comes without it.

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

# The identity provider whose tokens are accepted. A route that does not name this authorizer is open to everyone.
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
