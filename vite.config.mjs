// The web edition's city asset reader needs a network retry policy.
export default {
  plugins: [{
    name: 'city-asset-requests',
    transform(code, id) {
      if (!id.endsWith('/src/native/assets.js')) return
      return {code: "import {fetchAsset as fetch} from './fetch-asset.js'\n" + code, map: null}
    }
  }],
  build: {
    rollupOptions: {
      input: {
        index: 'index.html',
        maya: 'maya.html',
        eagle: 'eagle-flight.html'
      }
    }
  }
}
