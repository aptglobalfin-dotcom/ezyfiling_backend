#!/bin/bash

set -x

#git checkout develop

git pull origin develop

docker build -t apt-global-fincon-backend_apt-be .

docker rm -f apt-be || true

docker run -d -p 6100:5000 --name apt-be apt-global-fincon-backend_apt-be
