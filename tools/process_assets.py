import os
import sys
from PIL import Image

def clean_image(image_path, output_path=None, tolerance=30):
    """
    Removes background from an image.
    Assumes the background color is present in the top-left corner.
    Handles checkered patterns often found in AI generations by checking for similar gray/white tones.
    """
    print(f"Processing: {image_path}")
    
    try:
        img = Image.open(image_path).convert("RGBA")
        datas = img.getdata()
        
        # Get the corner color to assume as background
        bg_color = datas[0]
        
        new_data = []
        
        for item in datas:
            # Check if pixel is close to the background color
            # We check R, G, and B differences
            r_diff = abs(item[0] - bg_color[0])
            g_diff = abs(item[1] - bg_color[1])
            b_diff = abs(item[2] - bg_color[2])
            
            # Check for "gray/white checkerboard" pattern often seen in AI assets
            # If pixel is grayscale (R~=G~=B) and light (above 200) or specific gray
            is_grayscale = abs(item[0] - item[1]) < 10 and abs(item[1] - item[2]) < 10
            is_background_noise = is_grayscale and (item[0] > 200 or (120 < item[0] < 150))
            
            # If it matches the corner color within tolerance OR looks like checkerboard noise
            if (r_diff < tolerance and g_diff < tolerance and b_diff < tolerance) or is_background_noise:
                new_data.append((255, 255, 255, 0))  # Transparent
            else:
                new_data.append(item)
                
        img.putdata(new_data)
        
        if output_path:
            img.save(output_path, "PNG")
            print(f"Saved cleaned image to: {output_path}")
        else:
            # Overwrite
            img.save(image_path, "PNG")
            print(f"Overwrote original file: {image_path}")
            
    except Exception as e:
        print(f"Error processing {image_path}: {e}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python process_assets.py <file_or_directory>")
        print("Example: python process_assets.py assets/player.png")
        sys.exit(1)
        
    target = sys.argv[1]
    
    if os.path.isfile(target):
        clean_image(target)
    elif os.path.isdir(target):
        for root, dirs, files in os.walk(target):
            for file in files:
                if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                    clean_image(os.path.join(root, file))
