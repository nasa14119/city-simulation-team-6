# Reto Graphics

This repository has all the data for the 3D simulation of a city with use of code agents.

## Description

This project was build with the intention to run one simulation that can be view and modified by many person watching. The stack is Astro, react and Typescript in the frontend and in the backend primarly python, Numpy and Pandas (only to export csv's), and FastApi. This projects is base in websockets conections, to a separeted thread for this comunication. We follow a event driven architecture with a sreaming architecture for modules.

All aspects of this project were primarly build without the use of AI. The main use was for bug finding and documentation research.

## Instalation

Instruction for intalling and running the stable version ship.

### With Docker

```bash
git clone https://github.com/nasa14119/city-simulation-team-6.git && cd city-simulation-team-6.git
```

> [!WARNING]
> Docker daemon must be on befor you run the next command

Init env and bring the map base map from the repo

```bash
cat backend/bin/init-docker | bash
```

After init you can run `docker compose down` to turn down everyting

#### Commands

```bash
docker compose down # shut down everyting
docker compose up -d # start the cached version
docker compose up --build -d # build and run
```

> [!IMPORTANT]
> After changes in env variables you need to build again the container

### Development

For developing this project was build using

- bun >= 1.4.2
- uv >= 0.6.14
- python == 3.13

For instalation please check the readme of each part of the project for details
also check the `.env.example` to check the nesesary variables
