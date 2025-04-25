#!bin/bash

set -x

git checkout develop

git pull origin develop

docker build -t apt-global-fincon-backend_apt-be .

docker rm -f apt-global-fincon-backend_apt-be

docker run -d -p 6100:5000 --name apt-global-fincon-backend_apt-be apt-global-fincon-backend_apt-be

#docker rmi apt-global-fincon-backend_apt-be

