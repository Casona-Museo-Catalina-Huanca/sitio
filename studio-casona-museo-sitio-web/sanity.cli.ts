import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'wonimoi5',
    dataset: 'production'
  },
  // Hosted Studio URL: https://casonamuseocatalinahuanca.sanity.studio
  studioHost: 'casonamuseocatalinahuanca',
  deployment: {
    appId: 'nve5spwel1dob1izedmh6e42',
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
