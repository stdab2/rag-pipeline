output "web_bucket" {
  value = aws_s3_bucket.this["web"].bucket
}

output "uploads_bucket" {
  value = aws_s3_bucket.this["uploads"].bucket
}

output "ecr_repository_url" {
  value = aws_ecr_repository.api.repository_url
}

output "api_function_name" {
  value = aws_lambda_function.api.function_name
}

output "api_function_url" {
  value = aws_lambda_function_url.api.function_url
}

output "cloudfront_distribution_id" {
  value = aws_cloudfront_distribution.main.id
}

output "cloudfront_url" {
  value = "https://${aws_cloudfront_distribution.main.domain_name}"
}

output "github_deploy_role_arn" {
  value = aws_iam_role.github_deploy.arn
}
