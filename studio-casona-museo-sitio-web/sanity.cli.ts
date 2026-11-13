import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'wonimoi5',
    dataset: 'production',
  },
  // Hosted Studio URL: https://casonamuseocatalinahuanca.sanity.studio
  studioHost: 'casonamuseocatalinahuanca',
  deployment: {
    appId: 'nve5spwel1dob1izedmh6e42',
    autoUpdates: true,
  },
})
