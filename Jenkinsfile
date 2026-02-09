pipeline {
    agent any

    tools {
        jdk 'jdk17'
    }

    options {
        // Jenkins 설정에 등록된 GitLab Connection Name
        gitLabConnection('gitlab-connection-mango')
    }

    environment {
        DOCKER_HUB_CREDS = 'docker-hub-credential' 
        GIT_CREDS = 'gitlab-credential' 
        BE_ENV_FILE_ID = 'mango-be-env-file' // Jenkins에 등록한 Be Secret File ID
        FE_ENV_FILE_ID = 'mango-fe-env-file' // Jenkins에 등록한 Fe Secret File ID
        DOCKER_HUB_ID = 'cramfull99'
        DEPLOY_PATH = '/var/www/mango' // 호스트와 연결된 배포 경로
    }

    stages {
        stage('Initialize') {
            steps {
                script {
                    def branch = env.BRANCH_NAME
                    def branchParts = branch.tokenize('/')
                    if (branchParts.size() == 3 && branchParts[0] == "be" && branchParts[2] == "develop") {
                        env.IS_FE = "false"
                        def serviceName = branchParts[1] 
                        env.IMAGE_NAME = "mango-${serviceName}"
                        env.SERVICE_PATH = "backend/${serviceName}"
                        
                        echo "Target Branch: ${branch}"
                        echo "Service Name: ${serviceName}"
                    } else if (branchParts.size() == 2 && branchParts[0] == "fe" && branchParts[1] == "develop") {
                        env.IS_FE = "true"
                        env.SERVICE_PATH = "frontend/mango"
                        echo "Target Branch: ${branch} (Frontend)"
                    } else {
                        error "Unsupported branch pattern: ${branch}"
                    }
                }
            }
        }

        stage('Build & Deploy Frontend') {
            when { environment name: 'IS_FE', value: 'true' }
            steps {
                dir("${env.SERVICE_PATH}") {
                    withCredentials([file(credentialsId: "${env.FE_ENV_FILE_ID}", variable: 'FE_DOTENV')]) {
                        nodejs('node24') {
                            script {
                                // 빌드 실행 전, 가져온 파일을 .env로 복사
                                sh "cp \$FE_DOTENV .env"

                                sh 'pnpm install'
                                sh 'pnpm run build'
                                
                                // 4. 빌드 결과물(dist/)을 Nginx 경로로 복사
                                // 기존 파일이 꼬이지 않도록 대상 디렉토리를 먼저 정리하거나 덮어씁니다.
                                sh "mkdir -p ${env.DEPLOY_PATH}/frontend/dist/"
                                sh "rm -rf ${env.DEPLOY_PATH}/frontend/dist/*"
                                sh "cp -r dist/* ${env.DEPLOY_PATH}/frontend/dist/"
                                
                                echo "Frontend deployment to ${env.DEPLOY_PATH}/frontend/dist/ completed successfully."
                            }
                        }
                    }
                }
            }
        }

        stage('Build Backend') {
            when { environment name: 'IS_FE', value: 'false' }
            steps {
                dir("${env.SERVICE_PATH}") {
                    sh 'chmod +x gradlew'
                    sh './gradlew clean build -x test'
                }
            }
        }

        stage('Docker Push Backend') {
            when { environment name: 'IS_FE', value: 'false' }
            steps {
                script {
                    docker.withRegistry('', "${DOCKER_HUB_CREDS}") {
                        def customImage = docker.build("${DOCKER_HUB_ID}/${env.IMAGE_NAME}:${env.BUILD_NUMBER}", "-f ${env.SERVICE_PATH}/Dockerfile ${env.SERVICE_PATH}")
                        customImage.push()
                        customImage.push('latest')
                    }
                }
            }
        }

        stage('Deploy Backend (CD)') {
            when { environment name: 'IS_FE', value: 'false' }
            steps {
                script {
                    // 1. Secret File(.env)을 배포 경로로 복사
                    withCredentials([file(credentialsId: "${env.BE_ENV_FILE_ID}", variable: 'DOTENV')]) {
                        sh "cp \$DOTENV ${env.DEPLOY_PATH}/.env"
                    }
                    
                    // 2. 지정된 파일명(-f docker-compose.app.yml)으로 실행
                    def serviceName = env.BRANCH_NAME.tokenize('/')[1]
                    dir("${env.DEPLOY_PATH}") {
                        // -f 옵션으로 특정 컴포즈 파일을 지정합니다.
                        sh "docker compose -f docker-compose.app.yml pull ${serviceName}"
                        
                        if (serviceName == 'auction') {
			                    // 경매 서버는 항상 2대 유지하며 배포
			                    sh "docker compose -f docker-compose.app.yml up -d --scale auction=2 ${serviceName}"
				                } else {
			                    sh "docker compose -f docker-compose.app.yml up -d ${serviceName}"
				                }

                        sh "docker image prune -f"
                    }
                }
            }
        }
    }
    
    post {
        success {
            updateGitlabCommitStatus(state: 'success')
        }
        failure {
            updateGitlabCommitStatus(state: 'failed')
        }
    }
}