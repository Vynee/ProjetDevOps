pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '15'))
    }

    triggers {
        pollSCM('H/5 * * * *')
    }

    environment {
        APP_NAME       = 'movie-finder'
        IMAGE_BASE     = 'movie-finder-ci'
        CONTAINER_NAME = "movie-finder-smoke-${env.BUILD_NUMBER}"
        GIT_BASH       = 'C:\\Program Files\\Git\\bin\\bash.exe'
        DOCKER_BIN     = 'C:\\Users\\amirm\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Setup') {
            steps {
                script {
                    if (!isUnix() && fileExists("${env.DOCKER_BIN}\\docker.exe")) {
                        env.PATH = "${env.DOCKER_BIN};${env.PATH}"
                    }

                    if (env.CHANGE_ID) {
                        env.PIPELINE_FLOW = "Pull request #${env.CHANGE_ID} -> ${env.CHANGE_TARGET}"
                    } else if (env.TAG_NAME) {
                        env.PIPELINE_FLOW = "Release tag ${env.TAG_NAME}"
                    } else {
                        env.PIPELINE_FLOW = "Branch ${env.BRANCH_NAME ?: 'unknown'}"
                    }

                    def rawImageTag = env.TAG_NAME ?: (env.CHANGE_ID ? "pr-${env.CHANGE_ID}" : (env.BRANCH_NAME ?: 'local'))
                    def imageTag = rawImageTag.replaceAll('[^A-Za-z0-9_.-]', '-').toLowerCase()
                    env.IMAGE_TAG = "${imageTag}-b${env.BUILD_NUMBER}"
                    env.IMAGE_20 = "${env.IMAGE_BASE}:node20-${env.IMAGE_TAG}"
                    env.IMAGE_22 = "${env.IMAGE_BASE}:node22-${env.IMAGE_TAG}"
                    def buildSlug = (env.BUILD_TAG ?: "build-${env.BUILD_NUMBER}").replaceAll('[^A-Za-z0-9_.-]', '-').toLowerCase()
                    env.CONTAINER_NAME = "movie-finder-smoke-${buildSlug}"

                    echo "Pipeline flow: ${env.PIPELINE_FLOW}"
                    runCmd(
                        '''
                        @echo off
                        docker --version || exit /b 1
                        docker info --format "Docker Server Version: {{.ServerVersion}}" || exit /b 1
                        git --version || exit /b 1
                        ''',
                        '''
                        set -e
                        docker --version
                        docker info --format "Docker Server Version: {{.ServerVersion}}"
                        git --version
                        bash --version | head -n 1
                        '''
                    )
                }
            }
        }

        stage('Build and Lint') {
            parallel {
                stage('Node.js 20') {
                    steps {
                        script {
                            buildImage('20', env.IMAGE_20, 'build_node20.log')
                        }
                    }
                }
                stage('Node.js 22') {
                    steps {
                        script {
                            buildImage('22', env.IMAGE_22, 'build_node22.log')
                        }
                    }
                }
            }
        }

        stage('Docker Smoke Test') {
            steps {
                script {
                    runCmd(
                        '''
                        @echo off
                        docker rm -f %CONTAINER_NAME% >nul 2>&1
                        docker run -d --name "%CONTAINER_NAME%" -p 127.0.0.1::80 "%IMAGE_22%" > docker_run.log 2>&1
                        set RUN_RC=%ERRORLEVEL%
                        type docker_run.log
                        if not "%RUN_RC%"=="0" exit /b %RUN_RC%
                        docker port "%CONTAINER_NAME%" 80/tcp >> docker_run.log 2>&1
                        ''',
                        '''
                        set -e
                        docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true
                        docker run -d --name "${CONTAINER_NAME}" -p 127.0.0.1::80 "${IMAGE_22}" > docker_run.log 2>&1
                        cat docker_run.log
                        docker port "${CONTAINER_NAME}" 80/tcp >> docker_run.log 2>&1
                        '''
                    )

                    def portMapping = runCmd(
                        '@docker port ' + env.CONTAINER_NAME + ' 80/tcp',
                        'docker port "${CONTAINER_NAME}" 80/tcp | head -n 1',
                        true
                    ).trim()
                    def portParts = portMapping.tokenize(':')
                    def mappedPort = portParts ? portParts.last().trim() : ''
                    if (!mappedPort.isInteger()) {
                        error("Could not determine the mapped Docker port from: '${portMapping}'")
                    }

                    def targetHost = (isUnix() && fileExists('/.dockerenv')) ? 'host.docker.internal' : '127.0.0.1'
                    runCmd(
                        """
                        @echo off
                        set "BASH_EXE=bash"
                        if exist "%GIT_BASH%" set "BASH_EXE=%GIT_BASH%"
                        "%BASH_EXE%" scripts/smoke_test.sh ${mappedPort} reports
                        """,
                        """
                        HOST="${targetHost}" bash scripts/smoke_test.sh ${mappedPort} reports
                        """
                    )
                }
            }
        }
    }

    post {
        always {
            script {
                if (currentBuild.currentResult != 'SUCCESS') {
                    runCmd(
                        '@docker logs ' + env.CONTAINER_NAME + ' > container_failure.log 2>&1',
                        'docker logs "${CONTAINER_NAME}" > container_failure.log 2>&1 || true'
                    )
                }

                def gitCommit = 'N/A'
                if (fileExists('.git')) {
                    gitCommit = runCmd('@git rev-parse --short HEAD', 'git rev-parse --short HEAD', true).trim()
                }
                def reportContent = """========================================
JENKINS PIPELINE STATUS REPORT
========================================
Project       : ${env.APP_NAME}
Job Name      : ${env.JOB_NAME}
Build Number  : #${env.BUILD_NUMBER}
Flow          : ${env.PIPELINE_FLOW ?: 'N/A'}
Branch / Tag  : ${env.TAG_NAME ?: env.BRANCH_NAME ?: 'N/A'}
Git Commit    : ${gitCommit}
Images Built  : ${env.IMAGE_20 ?: 'N/A'}, ${env.IMAGE_22 ?: 'N/A'}
Container     : ${env.CONTAINER_NAME}
Status        : ${currentBuild.currentResult}
========================================
"""
                writeFile file: 'pipeline_report.txt', text: reportContent
                echo reportContent

                runCmd(
                    '''
                    @echo off
                    docker stop %CONTAINER_NAME% >nul 2>&1
                    docker rm -f %CONTAINER_NAME% >nul 2>&1
                    if defined IMAGE_20 docker rmi -f %IMAGE_20% >nul 2>&1
                    if defined IMAGE_22 docker rmi -f %IMAGE_22% >nul 2>&1
                    exit /b 0
                    ''',
                    '''
                    docker stop "${CONTAINER_NAME}" >/dev/null 2>&1 || true
                    docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true
                    if [ -n "${IMAGE_20:-}" ]; then docker rmi -f "${IMAGE_20}" >/dev/null 2>&1 || true; fi
                    if [ -n "${IMAGE_22:-}" ]; then docker rmi -f "${IMAGE_22}" >/dev/null 2>&1 || true; fi
                    '''
                )
            }
            archiveArtifacts artifacts: 'reports/**, *.log, pipeline_report.txt', allowEmptyArchive: true, fingerprint: true
        }
        success {
            echo "Pipeline completed successfully (${env.PIPELINE_FLOW})."
        }
        failure {
            echo 'Pipeline failed. Review the archived build and smoke-test logs.'
        }
    }
}

def runCmd(String winCmd, String unixCmd, boolean returnOut = false) {
    if (isUnix()) {
        return sh(script: unixCmd.stripIndent().trim(), returnStdout: returnOut)
    }
    return bat(script: winCmd.stripIndent().trim(), returnStdout: returnOut)
}

def buildImage(String runtimeVersion, String imageName, String logFile) {
    runCmd(
        """
        @echo off
        echo Building ${imageName} with Node.js ${runtimeVersion}...
        docker build --build-arg RUNTIME_VERSION=${runtimeVersion} -t ${imageName} . > ${logFile} 2>&1
        set BUILD_RC=%ERRORLEVEL%
        type ${logFile}
        exit /b %BUILD_RC%
        """,
        """
        set -e
        echo "Building ${imageName} with Node.js ${runtimeVersion}..."
        docker build --build-arg RUNTIME_VERSION=${runtimeVersion} -t "${imageName}" . > "${logFile}" 2>&1 || { cat "${logFile}"; exit 1; }
        cat "${logFile}"
        """
    )
}
