use wasm_bindgen::prelude::*;
use image::codecs::jpeg::JpegEncoder;
use std::io::Cursor;

#[wasm_bindgen]
pub fn compress_image(raw_file: &[u8], quality: u8) -> Vec<u8> {
    let img = match image::load_from_memory(raw_file) {
        Ok(i) => i,
        Err(_) => return raw_file.to_vec(), // Return original if load fails
    };

    let mut cursor = Cursor::new(Vec::new());
    let encoder = JpegEncoder::new_with_quality(&mut cursor, quality);
    
    if img.write_with_encoder(encoder).is_err() {
        return raw_file.to_vec();
    }

    let result = cursor.into_inner();
    
    // Safety check: if compressed is bigger, return original
    if result.len() > raw_file.len() {
        raw_file.to_vec()
    } else {
        result
    }
}

#[wasm_bindgen]
pub fn compress_pdf(raw_file: &[u8]) -> Vec<u8> {
    // Load PDF from memory
    let mut doc = match lopdf::Document::load_mem(raw_file) {
        Ok(d) => d,
        Err(_) => return raw_file.to_vec(),
    };

    // basic optimization: removes unused objects and compresses streams
    doc.compress();
    
    let mut result = Vec::new();
    if doc.save_to(&mut result).is_err() {
        return raw_file.to_vec();
    }

    result
}