terraform {
  required_version = ">= 1.5.0"
}

variable "namespace" {
  type        = string
  description = "Kubernetes namespace for PQC Migrate"
  default     = "pqc-migrate"
}

variable "image" {
  type        = string
  description = "Container image"
  default     = "pqc-migrate:0.1.0"
}

variable "replicas" {
  type    = number
  default = 2
}

resource "kubernetes_namespace" "pqc" {
  metadata {
    name = var.namespace
  }
}

resource "kubernetes_deployment" "pqc_migrate" {
  metadata {
    name      = "pqc-migrate"
    namespace = kubernetes_namespace.pqc.metadata[0].name
    labels = {
      app = "pqc-migrate"
    }
  }

  spec {
    replicas = var.replicas
    selector {
      match_labels = {
        app = "pqc-migrate"
      }
    }
    template {
      metadata {
        labels = {
          app = "pqc-migrate"
        }
      }
      spec {
        container {
          name  = "pqc-migrate"
          image = var.image
          port {
            container_port = 3457
          }
          env {
            name  = "NODE_ENV"
            value = "production"
          }
          env {
            name  = "PORT"
            value = "3457"
          }
          readiness_probe {
            http_get {
              path = "/api/status"
              port = 3457
            }
            initial_delay_seconds = 5
            period_seconds        = 10
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "pqc_migrate" {
  metadata {
    name      = "pqc-migrate"
    namespace = kubernetes_namespace.pqc.metadata[0].name
  }
  spec {
    selector = {
      app = "pqc-migrate"
    }
    port {
      port        = 80
      target_port = 3457
    }
    type = "ClusterIP"
  }
}

output "namespace" {
  value = var.namespace
}
