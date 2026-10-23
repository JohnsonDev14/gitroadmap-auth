@echo off
setlocal
title GitRoadmap Auth - Setup

echo ==========================================
echo   GitRoadmap Auth - Setup em outro PC
echo ==========================================
echo.

echo [1/7] Verificando ferramentas...
where node >nul 2>nul
if errorlevel 1 (
    echo ERRO: Node.js nao encontrado. Instale o Node.js LTS e tente novamente.
    goto :error
)
where npm >nul 2>nul
if errorlevel 1 (
    echo ERRO: npm nao encontrado.
    goto :error
)

node -v
npm -v
echo.

if not exist package.json (
    echo ERRO: package.json nao encontrado.
    echo Execute este arquivo dentro da pasta raiz do repositorio.
    goto :error
)

if not exist package-lock.json (
    echo ERRO: package-lock.json nao encontrado.
    echo Adicione o package-lock.json ao repositorio para instalar versoes reproduziveis.
    echo Como alternativa temporaria, execute npm install manualmente e versione o lockfile.
    goto :error
)

echo [2/7] Instalando dependencias do lockfile...
call npm ci
if errorlevel 1 (
    echo ERRO: npm ci falhou. Confira o erro acima antes de continuar.
    goto :error
)
echo.

echo [3/7] Conferindo dependencias de topo...
call npm ls --depth=0
if errorlevel 1 (
    echo AVISO: npm ls encontrou problemas na arvore de dependencias.
)
echo.

echo [4/7] Verificando vulnerabilidades...
call npm audit
if errorlevel 1 (
    echo.
    echo AVISO: npm audit encontrou vulnerabilidades ou nao conseguiu concluir.
    echo Nao execute npm audit fix --force automaticamente.
    echo Revise o relatorio antes de atualizar dependencias.
)
echo.

echo [5/7] Conferindo Nodemon, se instalado...
call npm ls nodemon
echo.

echo [6/7] Conferindo Prisma, se instalado...
call npx prisma -v
if errorlevel 1 (
    echo AVISO: nao foi possivel consultar o Prisma. Talvez ele nao esteja instalado neste projeto.
) else (
    echo.
    echo [7/7] Gerando Prisma Client...
    call npx prisma generate
    if errorlevel 1 (
        echo AVISO: Prisma Client nao foi gerado. Confira a configuracao do Prisma acima.
    )
)

echo.
echo ==========================================
echo Setup concluido. Revise os avisos acima.
echo Para iniciar, use o script definido em package.json.
echo ==========================================
goto :end

:error
echo.
echo Setup interrompido devido a um erro.
exit /b 1

:end
endlocal
pause
