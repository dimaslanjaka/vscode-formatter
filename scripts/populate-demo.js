import('./populate-demo-php.js')
  .then(() => import('./populate-demo-vscode-settings.js'))
  .then(() => import('./populate-demo-python.js'));
