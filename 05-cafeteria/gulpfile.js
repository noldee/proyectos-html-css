const { src, dest, watch, series, parallel } = require("gulp");

// CSS
const sass = require("gulp-sass")(require("sass"));
const postcss = require("gulp-postcss");
const autoprefixer = require("autoprefixer");
const sourcemaps = require("gulp-sourcemaps");
const cssnano = require("cssnano");

// Imágenes
const imagemin = require("gulp-imagemin");
const webp = require("gulp-webp");
const avif = require("gulp-avif");

// ================= CSS =================
function css(outputDir = "build") {
  return function processCss() {
    return src("src/scss/app.scss")
      .pipe(sourcemaps.init())
      .pipe(sass())
      .pipe(postcss([autoprefixer(), cssnano()]))
      .pipe(sourcemaps.write("."))
      .pipe(dest(`${outputDir}/css`));
  };
}

// ================= IMÁGENES =================
function imagenes(outputDir = "build") {
  return function processImagenes() {
    return src("src/img/**/*")
      .pipe(imagemin({ optimizationLevel: 3 }))
      .pipe(dest(`${outputDir}/img`));
  };
}

function versionWebp(outputDir = "build") {
  return function processWebp() {
    return src("src/img/**/*.{png,jpg}")
      .pipe(webp({ quality: 50 }))
      .pipe(dest(`${outputDir}/img`));
  };
}

function versionAvif(outputDir = "build") {
  return function processAvif() {
    return src("src/img/**/*.{png,jpg,jpeg,PNG,JPG,JPEG}")
      .pipe(avif({ quality: 50 }))
      .pipe(dest(`${outputDir}/img`));
  };
}

// ================= COPIAR ARCHIVOS ESTÁTICOS (PARA DIST) =================
function copiarHTML() {
  return src("*.html").pipe(dest("dist"));
}

function copiarJS() {
  return src("src/js/**/*.js", { allowEmpty: true }).pipe(dest("dist/js"));
}

// ================= TAREAS =================
function dev() {
  watch("src/scss/**/*.scss", css("build"));
  watch("src/img/**/*", imagenes("build"));
}

// Tarea para DESARROLLO -> guarda en build/
const devTask = series(
  imagenes("build"),
  versionWebp("build"),
  versionAvif("build"),
  css("build"),
  dev,
);

// Tarea para PRODUCCIÓN -> guarda en dist/
const buildTask = series(
  parallel(
    imagenes("dist"),
    versionWebp("dist"),
    versionAvif("dist"),
    css("dist"),
    copiarHTML,
    copiarJS,
  ),
);

exports.css = css("build");
exports.dev = dev;
exports.build = buildTask;
exports.default = devTask;
