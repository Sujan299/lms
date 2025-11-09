const SECRET = 'chatSecretKey2025';

function xorString(data, key) {
  let result = '';
  for (let i = 0; i < data.length; i++) {
    result += String.fromCharCode(
      data.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }
  return result;
}

exports.encrypt = function (data) {
  return Buffer.from(xorString(data, SECRET)).toString('base64');
};
exports.decrypt = function (enc) {
  const str = Buffer.from(enc, 'base64').toString();
  return xorString(str, SECRET);
};
