use image::ImageEncoder;
use std::io::Cursor;

pub fn encode_png(width: u32, height: u32, rgba_data: &[u8]) -> Result<Vec<u8>, String> {
    let mut png_bytes: Vec<u8> = Vec::new();
    let encoder = image::codecs::png::PngEncoder::new(Cursor::new(&mut png_bytes));
    encoder
        .write_image(rgba_data, width, height, image::ColorType::Rgba8)
        .map_err(|e| format!("PNG编码失败: {}", e))?;
    Ok(png_bytes)
}