Added

- **`mnema show` takes the start of an id.** Eight characters or more of hexadecimal digits and dashes, such as the
  first 13 an id is quoted by, serve the one record whose id begins with them, as its whole id would; a start that
  several ids share is refused with each of them, and asks for more of the id. The verbs that write still take whole ids.
