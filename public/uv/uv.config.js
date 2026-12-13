/*global Ultraviolet*/
self.__uv$config = {
  prefix: '/qamar7x/service/',
  encodeUrl: Ultraviolet.codec.xor.encode,
  decodeUrl: Ultraviolet.codec.xor.decode,
  handler: '/qamar7x/uv/uv.handler.js',
  client: '/qamar7x/uv/uv.client.js',
  bundle: '/qamar7x/uv/uv.bundle.js',
  config: '/qamar7x/uv/uv.config.js',
  sw: '/qamar7x/uv/uv.sw.js',
};
