pipeline {
    agent any

    parameters {
        string(
            name: 'IMAGE_NAMESPACE',
            defaultValue: 'your-dockerhub-username',
            description: 'Docker Hub namespace that will hold shortly-backend and shortly-client'
        )
        string(
            name: 'PUBLIC_BASE_URL',
            defaultValue: 'https://shortly.com',
            description: 'Public origin used by the client when calling the API and redirect endpoint'
        )
        booleanParam(
            name: 'DEPLOY_TO_K8S',
            defaultValue: false,
            description: 'Update existing Kubernetes deployments after publishing images'
        )
    }

    stages {
        stage('Backend tests') {
            steps {
                dir('server') {
                    sh 'mvn -B test'
                }
            }
        }

        stage('Frontend build') {
            steps {
                dir('client') {
                    sh 'npm ci && npm run build'
                }
            }
        }

        stage('Build and publish images') {
            steps {
                script {
                    if (params.IMAGE_NAMESPACE == 'your-dockerhub-username') {
                        error('Set IMAGE_NAMESPACE to your Docker Hub namespace before publishing.')
                    }
                }
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKERHUB_USERNAME',
                    passwordVariable: 'DOCKERHUB_TOKEN'
                )]) {
                    sh '''
                        set -eu
                        echo "$DOCKERHUB_TOKEN" | docker login --username "$DOCKERHUB_USERNAME" --password-stdin

                        docker build -f server/Dockerfile \
                          -t "$IMAGE_NAMESPACE/shortly-backend:$BUILD_NUMBER" \
                          -t "$IMAGE_NAMESPACE/shortly-backend:latest" server
                        docker build -f client/Dockerfile \
                          --build-arg VITE_API_BASE_URL="$PUBLIC_BASE_URL" \
                          -t "$IMAGE_NAMESPACE/shortly-client:$BUILD_NUMBER" \
                          -t "$IMAGE_NAMESPACE/shortly-client:latest" client

                        docker push "$IMAGE_NAMESPACE/shortly-backend:$BUILD_NUMBER"
                        docker push "$IMAGE_NAMESPACE/shortly-client:$BUILD_NUMBER"
                        docker push "$IMAGE_NAMESPACE/shortly-backend:latest"
                        docker push "$IMAGE_NAMESPACE/shortly-client:latest"
                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            when {
                expression { params.DEPLOY_TO_K8S }
            }
            steps {
                withCredentials([file(credentialsId: 'shortly-kubeconfig', variable: 'KUBECONFIG')]) {
                    sh '''
                        set -eu
                        kubectl -n shortly set image deployment/backend \
                          backend="$IMAGE_NAMESPACE/shortly-backend:$BUILD_NUMBER"
                        kubectl -n shortly set image deployment/frontend \
                          frontend="$IMAGE_NAMESPACE/shortly-client:$BUILD_NUMBER"
                        kubectl -n shortly rollout status deployment/backend --timeout=180s
                        kubectl -n shortly rollout status deployment/frontend --timeout=180s
                    '''
                }
            }
        }
    }
}
