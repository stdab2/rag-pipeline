provider "aws" {
  region = var.region

  default_tags {
    tags = {
      Project   = "rag-pipeline"
      ManagedBy = "terraform"
    }
  }
}
