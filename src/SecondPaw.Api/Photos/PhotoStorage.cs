using SkiaSharp;

namespace SecondPaw.Api.Photos;

public class PhotoStorage(string root)
{
    public const long MaxBytes = 10 * 1024 * 1024;

    // Маленький файл может распаковаться в гигабайты памяти, поэтому размер проверяем до декодирования
    private const long MaxPixels = 50_000_000;

    private static readonly SKSamplingOptions Sampling = new(SKFilterMode.Linear, SKMipmapMode.Linear);

    public string Root { get; } = Directory.CreateDirectory(root).FullName;

    public static string LargeName(string name) => $"{name}-1600.webp";

    public static string SmallName(string name) => $"{name}-800.webp";

    /// <returns>Имя снимка без размера или null, если это не картинка</returns>
    public async Task<string?> SaveAsync(Stream upload, CancellationToken ct)
    {
        using var buffer = new MemoryStream();
        await upload.CopyToAsync(buffer, ct);
        if (buffer.Length > MaxBytes)
        {
            return null;
        }

        using SKData data = SKData.CreateCopy(buffer.ToArray());
        using SKBitmap? photo = Decode(data);
        if (photo is null)
        {
            return null;
        }

        string name = Guid.NewGuid().ToString("N");
        await SaveSizeAsync(photo, 1600, LargeName(name), ct);
        await SaveSizeAsync(photo, 800, SmallName(name), ct);
        return name;
    }

    public void Delete(string name)
    {
        File.Delete(Path.Combine(Root, LargeName(name)));
        File.Delete(Path.Combine(Root, SmallName(name)));
    }

    private static SKBitmap? Decode(SKData data)
    {
        using SKCodec? codec = SKCodec.Create(data);
        if (codec?.EncodedFormat is not (SKEncodedImageFormat.Jpeg or SKEncodedImageFormat.Png or SKEncodedImageFormat.Webp)
            || (long)codec.Info.Width * codec.Info.Height > MaxPixels)
        {
            return null;
        }

        SKBitmap? bitmap = SKBitmap.Decode(codec);
        return bitmap is null ? null : Rotate(bitmap, codec.EncodedOrigin);
    }

    // Телефон хранит поворот в EXIF, а в готовый файл EXIF не попадает: в нём бывают координаты дома
    private static SKBitmap Rotate(SKBitmap source, SKEncodedOrigin origin)
    {
        int degrees = origin switch
        {
            SKEncodedOrigin.BottomRight => 180,
            SKEncodedOrigin.RightTop => 90,
            SKEncodedOrigin.LeftBottom => 270,
            _ => 0
        };
        if (degrees == 0)
        {
            return source;
        }

        using (source)
        {
            bool isSideways = degrees != 180;
            var rotated = new SKBitmap(
                isSideways ? source.Height : source.Width,
                isSideways ? source.Width : source.Height);
            using var canvas = new SKCanvas(rotated);
            canvas.Translate(rotated.Width / 2f, rotated.Height / 2f);
            canvas.RotateDegrees(degrees);
            canvas.DrawBitmap(source, -source.Width / 2f, -source.Height / 2f, Sampling);
            return rotated;
        }
    }

    private async Task SaveSizeAsync(SKBitmap photo, int side, string fileName, CancellationToken ct)
    {
        float scale = Math.Min(1f, side / (float)Math.Max(photo.Width, photo.Height));
        var size = new SKImageInfo(
            Math.Max(1, (int)Math.Round(photo.Width * scale)),
            Math.Max(1, (int)Math.Round(photo.Height * scale)));

        using SKBitmap resized = photo.Resize(size, Sampling);
        using SKData webp = resized.Encode(SKEncodedImageFormat.Webp, 78);
        await File.WriteAllBytesAsync(Path.Combine(Root, fileName), webp.ToArray(), ct);
    }
}
