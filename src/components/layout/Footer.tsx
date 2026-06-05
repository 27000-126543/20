import { Palette } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-art-accent text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
                <Palette className="text-white" size={22} />
              </div>
              <span className="text-xl font-bold font-serif">ArtVault</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              专业的艺术品拍卖与收藏管理平台，为收藏家提供鉴定、估值、交易、物流一站式服务。
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-gold-400">平台服务</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="hover:text-white cursor-pointer">艺术品鉴定</li>
              <li className="hover:text-white cursor-pointer">在线拍卖</li>
              <li className="hover:text-white cursor-pointer">收藏管理</li>
              <li className="hover:text-white cursor-pointer">展览活动</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-gold-400">帮助中心</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="hover:text-white cursor-pointer">新手指南</li>
              <li className="hover:text-white cursor-pointer">拍卖规则</li>
              <li className="hover:text-white cursor-pointer">物流说明</li>
              <li className="hover:text-white cursor-pointer">会员权益</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-gold-400">联系我们</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>客服热线：400-888-8888</li>
              <li>邮箱：service@artvault.com</li>
              <li>地址：上海市黄浦区艺术中心大厦</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-sm text-gray-500 text-center">
          © 2024 ArtVault · 艺术品拍卖与收藏管理平台 · 沪ICP备XXXXXXXX号
        </div>
      </div>
    </footer>
  )
}
