output "web_bucket" {
  value = aws_s3_bucket.this["web"].bucket
}

output "uploads_bucket" {
  value = aws_s3_bucket.this["uploads"].bucket
}

output "ecr_repository_url" {
  value = aws_ecr_repository.api.repository_url
}
