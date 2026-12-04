pipeline {
    agent any

    tools {
        // Configure these tool names in Jenkins: Manage Jenkins -> Tools
        maven 'Maven-3.9'
        jdk 'JDK-17'
    }

    environment {
        IMAGE_NAME     = 'smart-url-shortener'
        IMAGE_TAG      = "${env.BUILD_NUMBER}"
        MYSQL_DATABASE = 'url_shortener'
        MYSQL_USER     = 'urlshortener'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Stage 1: Checking out source code from Git...'
                checkout scm
            }
        }

        stage('Build') {
            steps {
                echo 'Stage 2: Compiling application with Maven...'
                sh 'mvn -B clean compile'
            }
        }

        stage('Test') {
            steps {
                echo 'Stage 3: Running unit and integration tests...'
                sh 'mvn -B test'
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'target/surefire-reports/*.xml'
                }
            }
        }

        stage('Package') {
            steps {
                echo 'Packaging executable Spring Boot JAR...'
                sh 'mvn -B package -DskipTests'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Stage 4: Building Docker image...'
                sh """
                    docker build -t ${IMAGE_NAME}:${IMAGE_TAG} -t ${IMAGE_NAME}:latest .
                """
            }
        }

        stage('Deploy with Docker Compose') {
            steps {
                echo 'Stage 5: Deploying application and MySQL via Docker Compose...'
                withCredentials([
                    string(credentialsId: 'mysql-password', variable: 'MYSQL_PASSWORD'),
                    string(credentialsId: 'mysql-root-password', variable: 'MYSQL_ROOT_PASSWORD')
                ]) {
                    sh '''
                        docker compose down
                        docker compose up -d --build
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "Deployment completed! Smart URL Shortener is live at http://localhost:8080"
        }
        failure {
            echo "Pipeline failed. Review console output and JUnit test reports."
        }
        always {
            sh 'docker image prune -f || true'
        }
    }
}
