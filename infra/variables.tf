variable "region" {
  type    = string
  default = "us-east-1"
}

variable "postgres_db_url" {
  type      = string
  sensitive = true
}

variable "openai_api_key" {
  type      = string
  sensitive = true
}

variable "embedding_model" {
  type    = string
  default = "text-embedding-3-small"
}
