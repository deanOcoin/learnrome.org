// the build scripts bundle the app's typescript in memory and import the result from a data:
// address (a file of a fixed name let two runs at once delete each other's). node names such a
// module by its whole address, about a megabyte of base64 for the corpus, so an error thrown
// while it loads printed that address twice around the one line that mattered. this says the
// error and stands '<bundle>' in for the address
export async function importBundle(text) {
  try {
    return await import('data:text/javascript;base64,' + Buffer.from(text).toString('base64'));
  } catch (err) {
    const said = String((err && err.stack) || err).replace(/data:text\/javascript;base64,[A-Za-z0-9+/=]+/g, '<bundle>');
    throw new Error(said);
  }
}
