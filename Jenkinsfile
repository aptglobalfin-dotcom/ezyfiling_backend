// Here is the pipeline script without using the GCP credentails 

pipeline {
    agent any

    environment {
        SSH_USER = credentials('backend-server') // Assumes a secret with username and password
    }

    stages {
        stage('Deploy over SSH') {
            steps {
                sh """
                sshpass -p 'Backe\$#@23nd' ssh -o StrictHostKeyChecking=no ubuntu@192.168.10.19 '
                    cd /home/ubuntu/projects/apt-global-fincon-backend &&
                    bash deploy.sh
                '
                """
            }
        }
    }
}




// pipeline {
//     agent any
//     environment {
//         GCR_REGION = 'asia-south1'
//         GCR_PROJECT_ID = 'antino-dev'
//         GCR_REPOSITORY = 'antino-dev'
//         ARTIFACTS_SERVICE_ACCOUNT_KEY = credentials('deployer')
//         GKE_CLUSTER_NAME = 'antino-dev'
//         KUBECONFIG_PATH = '/home/divyammathur/.kube/config'
//     }
 
//     stages {
//         stage('Clean Workspace') {
//             steps {
//                 deleteDir()
//             }
//         }
//         stage('Clone GitHub Repository') {
//             steps {
//                 git branch: 'develop', credentialsId: 'devops_git', url: 'https://github.com/antinolabs/apt-global-fincon-backend.git'
//                 // sh 'chmod -R 777 /var/lib/jenkins/workspace/*'
//             }
//         }
//         stage('Checkout Repo') {
//             steps {
//                 checkout scmGit(branches: [[name: '*/develop']], extensions: [], userRemoteConfigs: [[credentialsId: 'devops_git', url: 'https://github.com/antinolabs/apt-global-fincon-backend.git']])
//             }
//         }
//         stage('Build Docker Image') {
//             steps {
//                 script {
//                     sh 'docker build -t $JOB_NAME:v1.$BUILD_ID .'
//                     sh 'docker image tag $JOB_NAME:v1.$BUILD_ID $GCR_REGION-docker.pkg.dev/$GCR_PROJECT_ID/$GCR_REPOSITORY/$JOB_NAME:v1.$BUILD_ID'
// 		                sh 'docker image tag $JOB_NAME:v1.$BUILD_ID $GCR_REGION-docker.pkg.dev/$GCR_PROJECT_ID/$GCR_REPOSITORY/$JOB_NAME:latest'	
//                 }
//             }
//         }
//         stage('Push Image to Artifact Repo') {
//             steps {
//                 script {
//                         sh "gcloud auth activate-service-account --key-file=${artifacts_service_account_key}"
//                         sh "gcloud auth configure-docker $GCR_REGION-docker.pkg.dev --quiet"
//                         sh "docker push $GCR_REGION-docker.pkg.dev/$GCR_PROJECT_ID/$GCR_REPOSITORY/$JOB_NAME:v1.$BUILD_ID"
//                         sh "docker push $GCR_REGION-docker.pkg.dev/$GCR_PROJECT_ID/$GCR_REPOSITORY/$JOB_NAME:latest"
// 			                  sh "docker system prune -f"
//                     }
//             }
//         }
 
// 	stage('Deployment on GKE Cluster') {
//             steps {
//                 script {
// 	            sh "kubectl --kubeconfig=${KUBECONFIG_PATH} delete -f /var/lib/jenkins/workspace/apt-be-dev/deployment.yaml"		
//                     sh "kubectl --kubeconfig=${KUBECONFIG_PATH} apply -f /var/lib/jenkins/workspace/apt-be-dev/deployment.yaml"
// 		    sh "kubectl --kubeconfig=${KUBECONFIG_PATH} delete -f /var/lib/jenkins/workspace/apt-be-dev/redis.yaml"	
// 		    sh "kubectl --kubeconfig=${KUBECONFIG_PATH} apply -f /var/lib/jenkins/workspace/apt-be-dev/redis.yaml"
// 		    sh "kubectl --kubeconfig=${KUBECONFIG_PATH} apply -f /var/lib/jenkins/workspace/apt-be-dev/mongodb-pvc.yaml"
// 		    sh "kubectl --kubeconfig=${KUBECONFIG_PATH} apply -f /var/lib/jenkins/workspace/apt-be-dev/mongodb-dep.yaml"
// 		    sh "kubectl --kubeconfig=${KUBECONFIG_PATH} apply -f /var/lib/jenkins/workspace/apt-be-dev/mongodb-service.yaml"
//                 }
//             }
//         }        
//     }
// }



        
